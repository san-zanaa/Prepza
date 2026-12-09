import assert from "node:assert/strict"
import test from "node:test"
import { unzipSync } from "fflate"

import {
  findDuplicateGroups,
  filterAndSortGroups,
  HashCancelledError,
  hashFileSha256,
  scanFileHashes,
} from "../lib/duplicate-file-finder.ts"
import { createZipArchive, dedupeArchiveNames } from "../lib/zip-creator.ts"

function item(id: number, name: string, contents: string): { id: number; file: File } {
  return { id, file: new File([contents], name) }
}

test("SHA-256 matches the standard abc vector with both browser and streaming paths", async () => {
  const file = new File(["abc"], "one.txt")
  const expected = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
  assert.equal(await hashFileSha256(file), expected)
  assert.equal(await hashFileSha256(file, { forceStreaming: true }), expected)
  const multiBlock = new File([new Uint8Array(2 * 1024 * 1024 + 71).fill(0x5a)], "large.bin")
  const browserDigest = new Uint8Array(await crypto.subtle.digest("SHA-256", await multiBlock.arrayBuffer()))
  const expectedLarge = Array.from(browserDigest, (byte) => byte.toString(16).padStart(2, "0")).join("")
  assert.equal(await hashFileSha256(multiBlock, { forceStreaming: true }), expectedLarge)
})

test("identical content with different names forms an exact hash group", async () => {
  const scan = await scanFileHashes([item(1, "first.bin", "same bytes"), item(2, "renamed.dat", "same bytes")])
  assert.equal(scan.hashCount, 2)
  assert.equal(scan.files[0]?.hash, scan.files[1]?.hash)
  const groups = findDuplicateGroups(scan.files)
  assert.equal(groups.length, 1)
  assert.equal(groups[0]?.kind, "exact")
  assert.equal(groups[0]?.files.length, 2)
})

test("matching names or sizes with different contents are possible matches only", async () => {
  const sameName = await scanFileHashes([item(1, "resume.pdf", "one"), item(2, "resume.pdf", "two")])
  assert.notEqual(sameName.files[0]?.hash, sameName.files[1]?.hash)
  const nameGroup = findDuplicateGroups(sameName.files)[0]
  assert.equal(nameGroup?.kind, "possible")
  assert.deepEqual(nameGroup?.reasons, ["filename", "size"])

  const sameSize = await scanFileHashes([item(3, "left.txt", "abc"), item(4, "right.txt", "xyz")])
  assert.notEqual(sameSize.files[0]?.hash, sameSize.files[1]?.hash)
  assert.equal(findDuplicateGroups(sameSize.files)[0]?.kind, "possible")
  assert.deepEqual(findDuplicateGroups(sameSize.files)[0]?.reasons, ["size"])
})

test("finds several independent exact groups and skips hashing unique-size files", async () => {
  const scan = await scanFileHashes([
    item(1, "a", "alpha"), item(2, "b", "alpha"),
    item(3, "c", "bravo"), item(4, "d", "bravo"),
    item(5, "unique", "a longer unique file"),
  ])
  assert.equal(scan.hashCount, 4)
  const groups = findDuplicateGroups(scan.files)
  assert.equal(groups.length, 2)
  assert.ok(groups.every((group) => group.kind === "exact"))
})

test("keeps property matches visible when a candidate shares properties with an exact group", async () => {
  const scan = await scanFileHashes([
    item(1, "copy-a.dat", "alpha"),
    item(2, "copy-b.dat", "alpha"),
    item(3, "unconfirmed.dat", "bravo"),
  ])
  const groups = findDuplicateGroups(scan.files)
  assert.equal(groups.filter((group) => group.kind === "exact").length, 1)
  const possible = groups.find((group) => group.kind === "possible")
  assert.equal(possible?.files.length, 3)
  assert.deepEqual(possible?.reasons, ["size"])
})

test("filters, searches, and sorts exact and possible groups", async () => {
  const scan = await scanFileHashes([
    item(1, "zeta.bin", "alpha"), item(2, "zeta-copy.bin", "alpha"),
    item(3, "small-one.txt", "one!"), item(4, "small-two.txt", "two!"),
    item(5, "unique", "a different length"),
  ])
  const groups = findDuplicateGroups(scan.files)
  assert.equal(filterAndSortGroups(groups, "exact", "name", "zeta-copy").length, 1)
  assert.equal(filterAndSortGroups(groups, "possible", "name", "zeta").length, 0)
  assert.deepEqual(filterAndSortGroups(groups, "all", "size", "").map((group) => group.kind), ["exact", "possible"])
  assert.deepEqual(filterAndSortGroups(groups, "all", "group", "").map((group) => group.kind), ["possible", "exact"])
  assert.deepEqual(filterAndSortGroups(groups, "all", "name", "").map((group) => group.kind), ["possible", "exact"])
})

test("reports hash progress, streams large files in chunks, and supports cancellation", async () => {
  const large = new File([new Uint8Array(2 * 1024 * 1024)], "large.bin")
  const progress: number[] = []
  const hash = await hashFileSha256(large, { forceStreaming: true, onProgress: (read) => progress.push(read) })
  assert.equal(hash.length, 64)
  assert.ok(progress.length > 1)
  assert.equal(progress.at(-1), large.size)

  const controller = new AbortController()
  controller.abort()
  await assert.rejects(scanFileHashes([item(1, "a", "x"), item(2, "b", "x")], undefined, controller.signal), HashCancelledError)
})

test("continues past unreadable files and marks the failed hash without claiming an exact match", async () => {
  const unreadable = item(1, "report.txt", "same")
  Object.defineProperty(unreadable.file, "arrayBuffer", { value: () => Promise.reject(new Error("read failed")) })
  Object.defineProperty(unreadable.file, "slice", { value: () => { throw new Error("read failed") } })
  const scan = await scanFileHashes([unreadable, item(2, "report.txt", "same")])
  assert.equal(scan.files[0]?.hashError, true)
  assert.equal(scan.files[0]?.hash, null)
  assert.equal(scan.files[1]?.hashError, false)
  assert.equal(findDuplicateGroups(scan.files)[0]?.kind, "possible")
})

test("selected matching files can be zipped with unique names and unchanged bytes", async () => {
  const first = item(1, "report.txt", "first copy")
  const second = item(2, "report.txt", "second copy")
  const before = await Promise.all([first.file, second.file].map(async (file) => Array.from(new Uint8Array(await file.arrayBuffer()))))
  const sources = dedupeArchiveNames([
    { file: first.file, archiveName: first.file.name },
    { file: second.file, archiveName: second.file.name },
  ])
  const archive = await createZipArchive(sources, { level: "store" })
  const entries = unzipSync(new Uint8Array(await archive.blob.arrayBuffer()))
  assert.deepEqual(Object.keys(entries).sort(), ["report (2).txt", "report.txt"])
  assert.equal(new TextDecoder().decode(entries["report.txt"]), "first copy")
  assert.equal(new TextDecoder().decode(entries["report (2).txt"]), "second copy")
  assert.deepEqual(await Promise.all([first.file, second.file].map(async (file) => Array.from(new Uint8Array(await file.arrayBuffer())))), before)
})

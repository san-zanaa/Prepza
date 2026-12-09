import assert from "node:assert/strict"
import test from "node:test"

import { unzipSync, zipSync } from "fflate"

import { sanitizeZipPath } from "../lib/zip.ts"
import {
  ArchiveReadError,
  buildArchiveTree,
  extractArchiveEntries,
  filterArchiveTree,
  hasZipSignature,
  packExtractedFiles,
  readArchiveEntries,
  selectedFolderCount,
  sumUncompressed,
} from "../lib/zip-extractor.ts"

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function bytesOf(text: string): Uint8Array {
  return encoder.encode(text)
}

function makeZip(files: Record<string, Uint8Array>): Uint8Array {
  return zipSync(files, { level: 6 })
}

function joinChunks(chunks: readonly Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0)
  const bytes = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.length
  }
  return bytes
}

/** Builds an archive with entries fflate's high-level API cannot express. */
async function makeRawZip(
  names: readonly string[],
  contents: readonly string[]
): Promise<Uint8Array> {
  const { Zip, ZipPassThrough } = await import("fflate")
  const chunks: Uint8Array[] = []
  const archive = new Zip((error, chunk) => {
    if (!error && chunk) chunks.push(chunk)
  })
  for (const [index, name] of names.entries()) {
    const stream = new ZipPassThrough(name)
    archive.add(stream)
    stream.push(bytesOf(contents[index]), true)
  }
  archive.end()
  return joinChunks(chunks)
}

test("sanitizeZipPath blocks Zip Slip, drive letters and control chars", () => {
  assert.equal(sanitizeZipPath("../../etc/passwd"), null)
  assert.equal(sanitizeZipPath("..\\..\\windows\\system32"), null)
  assert.equal(sanitizeZipPath("C:\\Windows\\evil.dll"), null)
  assert.equal(sanitizeZipPath("C:relative.txt"), null)
  assert.equal(sanitizeZipPath("folder/CON.txt"), null)
  assert.equal(sanitizeZipPath("trailing-dot."), null)
  assert.equal(sanitizeZipPath("docs/../report.pdf"), "report.pdf")
  assert.equal(sanitizeZipPath("./folder/file.txt"), "folder/file.txt")
  assert.equal(sanitizeZipPath("notes/a\u0000.txt"), null)
  assert.equal(sanitizeZipPath("folder/"), "folder")
})

test("hasZipSignature recognises ZIP headers only", () => {
  assert.equal(hasZipSignature(new Uint8Array([0x50, 0x4b, 3, 4, 0])), true)
  assert.equal(hasZipSignature(new Uint8Array([0x50, 0x4b, 5, 6, 0])), true)
  assert.equal(hasZipSignature(bytesOf("PK")), false)
  assert.equal(hasZipSignature(bytesOf("not a zip file")), false)
})

test("preview lists nested entries with sizes and no decompression", async () => {
  const zip = makeZip({
    "readme.txt": bytesOf("hello world"),
    "docs/report.pdf": bytesOf("%PDF-1.4 sample"),
    "docs/images/logo.png": bytesOf("png bytes"),
  })
  const entries = await readArchiveEntries(zip)

  assert.equal(entries.length, 3)
  const report = entries.find((entry) => entry.path === "docs/report.pdf")
  assert.ok(report)
  assert.equal(report.isDirectory, false)
  assert.equal(report.extractable, true)
  assert.equal(report.uncompressedSize, "%PDF-1.4 sample".length)
  assert.equal(sumUncompressed(entries), 11 + 15 + 9)
})

test("invalid archives fail with a specific error code", async () => {
  await assert.rejects(
    readArchiveEntries(new Uint8Array(0)),
    (error: unknown) =>
      error instanceof ArchiveReadError && error.code === "empty"
  )
  await assert.rejects(
    readArchiveEntries(bytesOf("this file is definitely not a zip")),
    (error: unknown) =>
      error instanceof ArchiveReadError && error.code === "notZip"
  )

  const zip = makeZip({ "a.txt": bytesOf("content") })
  const truncated = zip.slice(0, zip.length - 30)
  await assert.rejects(
    readArchiveEntries(truncated),
    (error: unknown) =>
      error instanceof ArchiveReadError && error.code === "corrupt"
  )
})

test("extraction preserves folder structure, names and bytes", async () => {
  const zip = makeZip({
    "readme.txt": bytesOf("root file"),
    "nested/folder/data.json": bytesOf('{"key": "value"}'),
  })
  const entries = await readArchiveEntries(zip)
  const progress: number[] = []
  const { files, failures } = await extractArchiveEntries(
    zip,
    entries,
    (done) => progress.push(done)
  )

  assert.equal(failures.length, 0)
  assert.equal(files.length, 2)
  const json = files.find((file) => file.path === "nested/folder/data.json")
  assert.ok(json)
  assert.equal(decoder.decode(json.bytes), '{"key": "value"}')
  assert.equal(progress[0], 0)
  assert.equal(progress.at(-1), 2)
})

test("duplicate paths extract under unique names without losing data", async () => {
  const zip = await makeRawZip(["same.txt", "same.txt"], ["first", "second"])
  const entries = await readArchiveEntries(zip)

  assert.equal(entries.length, 2)
  assert.deepEqual(
    entries.map((entry) => entry.occurrence),
    [0, 1]
  )
  assert.equal(entries[0].safePath, "same.txt")
  assert.equal(entries[1].safePath, "same (2).txt")

  const { files, failures } = await extractArchiveEntries(zip, entries)
  assert.equal(failures.length, 0)
  assert.deepEqual(
    files.map((file) => file.path).sort(),
    ["same (2).txt", "same.txt"]
  )
  const renamed = files.find((file) => file.path === "same (2).txt")
  assert.ok(renamed)
  assert.equal(decoder.decode(renamed.bytes), "second")

  const caseCollisions = await makeRawZip(
    ["Report.txt", "report.TXT"],
    ["first case", "second case"]
  )
  const caseEntries = await readArchiveEntries(caseCollisions)
  assert.deepEqual(
    caseEntries.map((entry) => entry.safePath),
    ["Report.txt", "report (2).TXT"]
  )
})

test("rejects entries whose parent path is already a file", async () => {
  const zip = await makeRawZip(["folder", "folder/file.txt"], ["file", "child"])
  const entries = await readArchiveEntries(zip)

  assert.equal(entries[0].safePath, "folder")
  assert.equal(entries[1].safePath, null)
  assert.equal(entries[1].extractable, false)
  assert.equal(buildArchiveTree(entries).skipped.length, 1)
})

test("entries escaping the archive are skipped and never extracted", async () => {
  const zip = await makeRawZip(
    ["../../evil.txt", "safe.txt"],
    ["escape payload", "safe payload"]
  )
  const entries = await readArchiveEntries(zip)
  const evil = entries.find((entry) => entry.path === "../../evil.txt")

  assert.equal(evil?.safePath, null)
  assert.equal(evil?.extractable, false)

  const tree = buildArchiveTree(entries)
  assert.equal(tree.skipped.length, 1)
  assert.ok(tree.root.files.some((file) => file.path === "safe.txt"))

  const { files, failures } = await extractArchiveEntries(zip, entries)
  assert.equal(files.length, 1)
  assert.equal(files[0].path, "safe.txt")
  assert.equal(failures.length, 1)
  assert.equal(failures[0].reason, "unsafe")
})

test("search reveals matching files and keeps their folders visible", async () => {
  const zip = makeZip({
    "notes/a.txt": bytesOf("alpha"),
    "notes/b.md": bytesOf("beta"),
    "photos/c.png": bytesOf("gamma"),
  })
  const entries = await readArchiveEntries(zip)
  const { root } = buildArchiveTree(entries)

  const everything = filterArchiveTree(root, "")
  assert.equal(everything.files.size, 3)
  assert.equal(everything.folders.size, 2)

  const byFolder = filterArchiveTree(root, "notes")
  assert.ok(byFolder.folders.has("notes"))
  assert.equal(byFolder.files.size, 2)
  assert.ok(!byFolder.folders.has("photos"))

  const byName = filterArchiveTree(root, "b.md")
  assert.equal(byName.files.size, 1)
  assert.ok(byName.folders.has("notes"))
  assert.ok(!byName.folders.has("photos"))

  const noMatch = filterArchiveTree(root, "zzz")
  assert.equal(noMatch.files.size, 0)
  assert.equal(noMatch.folders.size, 0)
})

test("folder selection counts only fully selected top folders", async () => {
  const zip = makeZip({
    "docs/a.txt": bytesOf("a"),
    "docs/b.txt": bytesOf("b"),
    "c.txt": bytesOf("c"),
  })
  const entries = await readArchiveEntries(zip)
  const { root } = buildArchiveTree(entries)

  const all = new Set(entries.map((entry) => entry.id))
  assert.equal(selectedFolderCount(root, (id) => all.has(id)), 1)

  const oneFile = new Set(
    entries
      .filter((entry) => entry.path === "docs/a.txt")
      .map((entry) => entry.id)
  )
  assert.equal(selectedFolderCount(root, (id) => oneFile.has(id)), 0)
})

test("packed results reopen as a valid ZIP with structure intact", async () => {
  const packed = await packExtractedFiles([
    { path: "folder/file.txt", bytes: bytesOf("payload") },
    { path: "top.txt", bytes: bytesOf("top level") },
  ])
  assert.equal(hasZipSignature(packed), true)

  const entries = await readArchiveEntries(packed)
  assert.equal(entries.length, 2)
  const { files, failures } = await extractArchiveEntries(packed, entries)
  assert.equal(failures.length, 0)
  const nested = files.find((file) => file.path === "folder/file.txt")
  assert.ok(nested)
  assert.equal(decoder.decode(nested.bytes), "payload")

  // The bytes must also survive a plain fflate read, like any other ZIP tool.
  const reopened = unzipSync(packed)
  assert.ok(reopened["top.txt"])
  assert.equal(decoder.decode(reopened["top.txt"]), "top level")
})

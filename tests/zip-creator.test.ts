import assert from "node:assert/strict"
import test from "node:test"

import { unzipSync } from "fflate"

import {
  archiveNameFor,
  compressionPercent,
  createZipArchive,
  dedupeArchiveNames,
  type ZipProgress,
  type ZipSourceEntry,
} from "../lib/zip-creator.ts"

const decoder = new TextDecoder()

function source(name: string, content: string): ZipSourceEntry {
  return { file: new File([content], name), archiveName: name }
}

test("archiveNameFor keeps plain file names", () => {
  assert.equal(archiveNameFor(new File(["x"], "report.pdf")), "report.pdf")
  assert.equal(archiveNameFor(new File(["x"], "my file.pdf")), "my file.pdf")
})

test("dedupeArchiveNames renames collisions without touching the input", () => {
  const sources = [source("cv.pdf", "a"), source("cv.pdf", "b"), source("cv (2).pdf", "c")]
  const deduped = dedupeArchiveNames(sources)

  assert.equal(sources[1].archiveName, "cv.pdf")
  assert.deepEqual(
    deduped.map((entry) => entry.archiveName),
    ["cv.pdf", "cv (2).pdf", "cv (2) (2).pdf"]
  )
})

test("compressionPercent reports savings only when the archive shrinks", () => {
  assert.equal(compressionPercent(1000, 400), 60)
  assert.equal(compressionPercent(1000, 500), 50)
  assert.equal(compressionPercent(1000, 999), 0)
  assert.equal(compressionPercent(1000, 1000), null)
  assert.equal(compressionPercent(1000, 1200), null)
  assert.equal(compressionPercent(0, 0), null)
})

test("createZipArchive round-trips file contents at every level", async () => {
  const sources = [
    source("hello.txt", "Hello ZIP"),
    source("docs/note.txt", "nested content"),
  ]

  for (const level of ["store", "fast", "normal", "best"] as const) {
    const events: ZipProgress[] = []
    const archive = await createZipArchive(sources, {
      level,
      onProgress: (event) => events.push(event),
    })

    assert.equal(archive.entryCount, 2)
    assert.ok(archive.size > 0)
    assert.equal((await archive.blob.arrayBuffer()).byteLength, archive.size)

    const files = unzipSync(new Uint8Array(await archive.blob.arrayBuffer()))
    assert.equal(decoder.decode(files["hello.txt"]), "Hello ZIP")
    assert.equal(decoder.decode(files["docs/note.txt"]), "nested content")

    assert.ok(events.some((event) => event.phase === "reading"))
    assert.ok(events.some((event) => event.phase === "compressing"))
    assert.equal(events.at(-1)?.percent, 100)
  }
})

test("createZipArchive refuses an empty file list", async () => {
  await assert.rejects(createZipArchive([], { level: "store" }))
})

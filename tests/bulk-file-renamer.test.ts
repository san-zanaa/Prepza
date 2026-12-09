import assert from "node:assert/strict"
import test from "node:test"
import { unzipSync } from "fflate"

import {
  canDownloadRenamedFiles,
  DEFAULT_RENAME_SETTINGS,
  previewBulkRenames,
  type RenameSettings,
} from "../lib/bulk-file-renamer.ts"
import { createZipArchive } from "../lib/zip-creator.ts"

const fixedDate = new Date(2024, 1, 3)

function settings(overrides: Partial<RenameSettings> = {}): RenameSettings {
  return { ...DEFAULT_RENAME_SETTINGS, ...overrides }
}

function names(files: string[], options: RenameSettings) {
  return previewBulkRenames(files.map((name) => ({ name })), options, fixedDate)
}

test("previews custom and zero-padded sequential names while preserving extensions", () => {
  assert.deepEqual(names(["first.pdf", "second.txt"], settings({ mode: "custom", baseName: "Document" })).map(({ proposedName }) => proposedName), ["Document.pdf", "Document.txt"])
  assert.deepEqual(names(["first.pdf", "second.txt"], settings({ mode: "sequence", baseName: "Document", startNumber: 7, digits: 4, separator: "-" })).map(({ proposedName }) => proposedName), ["Document-0007.pdf", "Document-0008.txt"])
})

test("supports prefix, suffix, find/replace, date, case and whitespace patterns", () => {
  assert.equal(names(["report final.pdf"], settings({ mode: "prefix", prefix: "2025_" }))[0]?.proposedName, "2025_report final.pdf")
  assert.equal(names(["report final.pdf"], settings({ mode: "suffix", suffix: "_signed" }))[0]?.proposedName, "report final_signed.pdf")
  assert.equal(names(["report final.pdf"], settings({ mode: "replace", findText: "final", replaceText: "draft" }))[0]?.proposedName, "report draft.pdf")
  assert.equal(names(["report final.pdf"], settings({ mode: "custom", baseName: "Course Notes", addDate: true, spaces: "hyphen", letterCase: "uppercase" }))[0]?.proposedName, "COURSE-NOTES_2024-02-03.pdf")
  assert.equal(names(["report final.pdf"], settings({ mode: "replace", findText: " ", replaceText: "_", spaces: "remove", letterCase: "titlecase" }))[0]?.proposedName, "Report_Final.pdf")
  assert.equal(names(["report final.pdf"], settings({ mode: "prefix", spaces: "remove", letterCase: "lowercase" }))[0]?.proposedName, "reportfinal.pdf")
})

test("allows changing or removing an extension separately from the name", () => {
  assert.equal(names(["report.pdf"], settings({ mode: "custom", baseName: "Report", extensionMode: "change", newExtension: "docx" }))[0]?.proposedName, "Report.docx")
  assert.equal(names(["report.pdf"], settings({ mode: "custom", baseName: "Report", extensionMode: "change", newExtension: "" }))[0]?.proposedName, "Report")
})

test("sanitizes unsafe stems and blocks invalid or colliding output names", () => {
  const sanitized = names(["source.txt"], settings({ mode: "custom", baseName: "../CON:" }))[0]
  assert.equal(sanitized?.proposedName, ".._CON_.txt")
  assert.equal(sanitized?.sanitized, true)
  assert.equal(sanitized?.error, null)
  assert.equal(names(["a.txt"], settings({ mode: "custom", baseName: "CON" }))[0]?.proposedName, "_CON.txt")

  const duplicate = names(["a.pdf", "b.pdf"], settings({ mode: "custom", baseName: "same" }))
  assert.deepEqual(duplicate.map(({ duplicate: value }) => value), [true, true])
  assert.equal(canDownloadRenamedFiles(duplicate), false)

  assert.equal(names(["a.pdf"], settings({ mode: "custom", baseName: "" }))[0]?.error, "empty")
  assert.equal(names(["a.pdf"], settings({ mode: "custom", baseName: "ok", extensionMode: "change", newExtension: "bad/name" }))[0]?.error, "invalidExtension")
  assert.equal(names(["a.pdf"], settings({ mode: "custom", baseName: "a".repeat(256) }))[0]?.error, "tooLong")
})

test("ZIP contains renamed copies with byte-identical contents and leaves source files unchanged", async () => {
  const originals = [new File([new Uint8Array([0, 1, 2, 255])], "photo one.bin"), new File(["sample text"], "notes.txt")]
  const before = await Promise.all(originals.map(async (file) => new Uint8Array(await file.arrayBuffer())))
  const previews = previewBulkRenames(originals, settings({ mode: "sequence", baseName: "Backup", startNumber: 1, digits: 2 }))
  assert.equal(canDownloadRenamedFiles(previews), true)

  const archive = await createZipArchive(originals.map((file, index) => ({ file, archiveName: previews[index]!.proposedName })), { level: "store" })
  const contents = unzipSync(new Uint8Array(await archive.blob.arrayBuffer()))
  assert.deepEqual(Array.from(contents["Backup_01.bin"] ?? []), Array.from(before[0] ?? []))
  assert.deepEqual(new TextDecoder().decode(contents["Backup_02.txt"]), "sample text")
  assert.deepEqual(
    await Promise.all(originals.map(async (file) => Array.from(new Uint8Array(await file.arrayBuffer())))),
    before.map((bytes) => Array.from(bytes))
  )
})

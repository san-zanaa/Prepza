import assert from "node:assert/strict"
import test from "node:test"
import { zipSync } from "fflate"

import { detectFileType, detectOfficeDocument } from "../lib/file-type-detector.ts"

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const pdf = new TextEncoder().encode("%PDF-1.7")
const zip = new Uint8Array([0x50, 0x4b, 0x03, 0x04])

test("identifies common signatures and keeps extension/MIME comparisons", () => {
  assert.equal(detectFileType(pdf, "report.pdf", "application/pdf").format?.format, "PDF")
  assert.equal(detectFileType(png, "photo.png", "image/png").format?.format, "PNG image")
  assert.equal(detectFileType(new Uint8Array([0xff, 0xd8, 0xff, 0x00]), "photo.jpg", "image/jpeg").format?.format, "JPEG image")
  assert.equal(detectFileType(zip, "archive.zip", "application/zip").format?.format, "ZIP archive")
})

test("flags renamed extensions and conflicting MIME types", () => {
  const renamed = detectFileType(png, "photo.pdf", "application/pdf")
  assert.equal(renamed.extensionMatches, false)
  assert.equal(renamed.mimeMatches, false)
  const wrongMime = detectFileType(png, "photo.png", "text/plain")
  assert.equal(wrongMime.extensionMatches, true)
  assert.equal(wrongMime.mimeMatches, false)
})

test("reports unknown binary, text and empty inputs without guessing from properties", () => {
  assert.equal(detectFileType(new Uint8Array([0, 5, 31, 255]), "mystery.pdf", "application/pdf").format, null)
  assert.equal(detectFileType(new TextEncoder().encode("plain words"), "notes.unknown", "").isText, true)
  assert.equal(detectFileType(new Uint8Array(), "empty", "").format, null)
})

test("distinguishes OOXML file types using bounded ZIP directory metadata", async () => {
  const docx = zipSync({ "[Content_Types].xml": new Uint8Array(), "word/document.xml": new Uint8Array() })
  const format = await detectOfficeDocument(new Blob([docx]))
  assert.equal(format?.format, "DOCX document")
})

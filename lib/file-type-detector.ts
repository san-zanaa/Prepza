export type FileCategory =
  | "image" | "audio" | "video" | "archive" | "document"
  | "database" | "executable" | "font" | "text" | "binary"

export type FileFormat = {
  format: string
  extensions: readonly string[]
  mime: string
  category: FileCategory
  signature: string
  mimeAliases?: readonly string[]
}

export type FileDetection = {
  format: FileFormat | null
  extension: string
  extensionMatches: boolean | null
  mimeMatches: boolean | null
  isText: boolean
}

const formats: readonly FileFormat[] = [
  { format: "PDF", extensions: ["pdf"], mime: "application/pdf", category: "document", signature: "%PDF-", mimeAliases: ["application/x-pdf"] },
  { format: "PNG image", extensions: ["png"], mime: "image/png", category: "image", signature: "PNG signature" },
  { format: "JPEG image", extensions: ["jpg", "jpeg", "jpe"], mime: "image/jpeg", category: "image", signature: "JPEG signature", mimeAliases: ["image/jpg"] },
  { format: "GIF image", extensions: ["gif"], mime: "image/gif", category: "image", signature: "GIF87a / GIF89a" },
  { format: "WebP image", extensions: ["webp"], mime: "image/webp", category: "image", signature: "RIFF … WEBP" },
  { format: "ZIP archive", extensions: ["zip"], mime: "application/zip", category: "archive", signature: "PK ZIP signature", mimeAliases: ["application/x-zip-compressed", "application/x-zip"] },
  { format: "RAR archive", extensions: ["rar"], mime: "application/vnd.rar", category: "archive", signature: "RAR signature", mimeAliases: ["application/x-rar-compressed", "application/x-rar"] },
  { format: "7-Zip archive", extensions: ["7z"], mime: "application/x-7z-compressed", category: "archive", signature: "7-Zip signature" },
  { format: "GZIP archive", extensions: ["gz", "gzip"], mime: "application/gzip", category: "archive", signature: "GZIP signature", mimeAliases: ["application/x-gzip"] },
  { format: "BZip2 archive", extensions: ["bz2"], mime: "application/x-bzip2", category: "archive", signature: "BZh signature" },
  { format: "XZ archive", extensions: ["xz"], mime: "application/x-xz", category: "archive", signature: "XZ signature" },
  { format: "DOCX document", extensions: ["docx"], mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", category: "document", signature: "ZIP container with Word document entries" },
  { format: "XLSX spreadsheet", extensions: ["xlsx"], mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", category: "document", signature: "ZIP container with Excel workbook entries" },
  { format: "PPTX presentation", extensions: ["pptx"], mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation", category: "document", signature: "ZIP container with PowerPoint entries" },
  { format: "MP3 audio", extensions: ["mp3"], mime: "audio/mpeg", category: "audio", signature: "ID3 or MPEG audio frame", mimeAliases: ["audio/mp3", "audio/x-mp3"] },
  { format: "WAV audio", extensions: ["wav", "wave"], mime: "audio/wav", category: "audio", signature: "RIFF … WAVE", mimeAliases: ["audio/x-wav", "audio/wave"] },
  { format: "MP4 media", extensions: ["mp4", "m4v", "m4a"], mime: "video/mp4", category: "video", signature: "ISO Base Media (ftyp)", mimeAliases: ["application/mp4", "audio/mp4"] },
  { format: "Ogg media", extensions: ["ogg", "ogv", "oga", "opus"], mime: "application/ogg", category: "audio", signature: "OggS", mimeAliases: ["audio/ogg", "video/ogg"] },
  { format: "FLAC audio", extensions: ["flac"], mime: "audio/flac", category: "audio", signature: "fLaC" },
  { format: "SQLite database", extensions: ["sqlite", "sqlite3", "db"], mime: "application/vnd.sqlite3", category: "database", signature: "SQLite format 3" },
  { format: "Windows executable", extensions: ["exe", "dll"], mime: "application/vnd.microsoft.portable-executable", category: "executable", signature: "MZ" },
  { format: "ELF executable", extensions: ["elf", "so"], mime: "application/x-elf", category: "executable", signature: "ELF" },
  { format: "WOFF font", extensions: ["woff"], mime: "font/woff", category: "font", signature: "wOFF" },
  { format: "WOFF2 font", extensions: ["woff2"], mime: "font/woff2", category: "font", signature: "wOF2" },
  { format: "TrueType font", extensions: ["ttf"], mime: "font/ttf", category: "font", signature: "TrueType sfnt" },
  { format: "OpenType font", extensions: ["otf"], mime: "font/otf", category: "font", signature: "OTTO" },
]

function starts(bytes: Uint8Array, signature: readonly number[]): boolean {
  return signature.every((value, index) => bytes[index] === value)
}

function isText(bytes: Uint8Array): boolean {
  if (!bytes.length) return false
  let printable = 0
  for (const byte of bytes) {
    if (byte === 0) return false
    if (byte === 9 || byte === 10 || byte === 13 || byte >= 32) printable += 1
  }
  return printable / bytes.length > 0.9
}

function signatureFormat(bytes: Uint8Array): FileFormat | null {
  if (bytes.length >= 5 && new TextDecoder().decode(bytes.subarray(0, 5)) === "%PDF-") return formats[0]
  if (starts(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return formats[1]
  if (starts(bytes, [0xff, 0xd8, 0xff])) return formats[2]
  if (bytes.length >= 6 && ["GIF87a", "GIF89a"].includes(new TextDecoder().decode(bytes.subarray(0, 6)))) return formats[3]
  if (bytes.length >= 12 && new TextDecoder().decode(bytes.subarray(0, 4)) === "RIFF") {
    const riffType = new TextDecoder().decode(bytes.subarray(8, 12))
    if (riffType === "WEBP") return formats[4]
    if (riffType === "WAVE") return formats[15]
  }
  if (starts(bytes, [0x50, 0x4b]) && [[3, 4], [5, 6], [7, 8]].some((pair) => bytes[2] === pair[0] && bytes[3] === pair[1])) return formats[5]
  if (starts(bytes, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07]) && (bytes[6] === 0 || bytes[6] === 1)) return formats[6]
  if (starts(bytes, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) return formats[7]
  if (starts(bytes, [0x1f, 0x8b])) return formats[8]
  if (starts(bytes, [0x42, 0x5a, 0x68])) return formats[9]
  if (starts(bytes, [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00])) return formats[10]
  if (starts(bytes, [0x49, 0x44, 0x33]) || (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) return formats[14]
  if (new TextDecoder().decode(bytes.subarray(4, 8)) === "ftyp" && bytes.length >= 8) return formats[16]
  if (new TextDecoder().decode(bytes.subarray(0, 4)) === "OggS") return formats[17]
  if (new TextDecoder().decode(bytes.subarray(0, 4)) === "fLaC") return formats[18]
  if (new TextDecoder().decode(bytes.subarray(0, 16)) === "SQLite format 3\0") return formats[19]
  if (starts(bytes, [0x4d, 0x5a])) return formats[20]
  if (starts(bytes, [0x7f, 0x45, 0x4c, 0x46])) return formats[21]
  const firstFour = new TextDecoder().decode(bytes.subarray(0, 4))
  if (firstFour === "wOFF") return formats[22]
  if (firstFour === "wOF2") return formats[23]
  if (firstFour === "OTTO") return formats[25]
  if (starts(bytes, [0x00, 0x01, 0x00, 0x00])) return formats[24]
  return null
}

function extensionOf(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? name
  const dot = base.lastIndexOf(".")
  return dot > 0 && dot < base.length - 1 ? base.slice(dot + 1).toLowerCase() : ""
}

export function detectFileType(
  bytes: Uint8Array,
  filename: string,
  browserMime: string
): FileDetection {
  const extension = extensionOf(filename)
  const format = signatureFormat(bytes)
  const mime = browserMime.trim().toLowerCase().split(";")[0]
  const genericMime = !mime || mime === "application/octet-stream" || mime === "binary/octet-stream"
  return {
    format,
    extension,
    extensionMatches: format ? format.extensions.includes(extension) : null,
    mimeMatches: format && !genericMime ? mime === format.mime || format.mimeAliases?.includes(mime) === true : null,
    isText: !format && isText(bytes),
  }
}

/** Reads a bounded ZIP directory to distinguish OOXML documents without loading the archive body. */
export async function detectOfficeDocument(file: Blob): Promise<FileFormat | null> {
  const tailSize = Math.min(file.size, 65_557)
  const tail = new Uint8Array(await file.slice(file.size - tailSize).arrayBuffer())
  let eocd = -1
  for (let index = tail.length - 22; index >= Math.max(0, tail.length - 65_557); index -= 1) {
    if (tail[index] === 0x50 && tail[index + 1] === 0x4b && tail[index + 2] === 0x05 && tail[index + 3] === 0x06) { eocd = index; break }
  }
  if (eocd < 0) return null
  const view = new DataView(tail.buffer, tail.byteOffset + eocd)
  const directorySize = view.getUint32(12, true)
  const directoryOffset = view.getUint32(16, true)
  if (directorySize > 1024 * 1024 || directoryOffset + directorySize > file.size) return null
  const directory = new TextDecoder("latin1").decode(new Uint8Array(await file.slice(directoryOffset, directoryOffset + directorySize).arrayBuffer()))
  if (directory.includes("word/document.xml")) return formats[11]
  if (directory.includes("xl/workbook.xml")) return formats[12]
  if (directory.includes("ppt/presentation.xml")) return formats[13]
  return null
}

/** Shared ZIP helpers used by Split PDF, Compress PDF, ZIP Creator and ZIP Extractor. */

/** Zips files in the browser. Used by Split PDF and Compress PDF. */
export async function zipPdfs(
  files: { name: string; bytes: Uint8Array }[]
): Promise<Uint8Array> {
  const { zip } = await import("fflate")
  return new Promise((resolve, reject) => {
    zip(
      Object.fromEntries(files.map((file) => [file.name, file.bytes])),
      { level: 0 },
      (error, data) => {
        if (error) reject(error)
        else resolve(data)
      }
    )
  })
}

/**
 * Builds a ZIP archive from path/bytes pairs. A slash inside `name` becomes a
 * folder, so `reports/cv.pdf` keeps that structure when the archive is opened
 * again. Names must be unique: duplicates overwrite each other, so callers
 * should run them through `dedupeZipPaths` first.
 *
 * `level` 0 stores entries without recompressing (fast, ideal for data that
 * was just decompressed), 6 deflate-compresses them.
 */
export async function zipFiles(
  entries: readonly { name: string; bytes: Uint8Array }[],
  level: 0 | 6 = 6
): Promise<Uint8Array> {
  const { zipSync } = await import("fflate")
  const zippable: Record<string, Uint8Array> = {}
  for (const entry of entries) zippable[entry.name] = entry.bytes
  return zipSync(zippable, { level })
}

/**
 * Normalises an archive entry path into a safe, relative path.
 *
 * This is the Zip Slip defence: entries such as `../../etc/passwd`,
 * `C:\Windows\evil.dll` or `/etc/passwd` must never be able to point outside
 * the archive root. Returns `null` when no safe path remains.
 */
export function sanitizeZipPath(rawPath: string): string | null {
  const unified = rawPath.replace(/\\/g, "/")
  // Control characters (NUL especially) break paths and hide malicious names.
  for (let index = 0; index < unified.length; index += 1) {
    if (unified.charCodeAt(index) < 32) return null
  }

  const segments: string[] = []
  for (const segment of unified.split("/")) {
    if (!segment || segment === ".") continue
    if (segment === "..") {
      // Walking above the archive root is the attack itself.
      if (segments.length === 0) return null
      segments.pop()
      continue
    }
    const isDriveLetter =
      segments.length === 0 &&
      segment.length === 2 &&
      segment[1] === ":" &&
      ((segment[0] >= "a" && segment[0] <= "z") ||
        (segment[0] >= "A" && segment[0] <= "Z"))
    if (isDriveLetter) return null
    segments.push(segment)
  }

  if (segments.length === 0) return null
  return segments.join("/")
}

/** Renames duplicate paths to `name (2).ext`, keeping the first one as-is. */
export function dedupeZipPaths(paths: readonly string[]): string[] {
  const used = new Set<string>()
  const result: string[] = []

  for (const path of paths) {
    let candidate = path
    if (used.has(candidate)) {
      const slash = path.lastIndexOf("/")
      const directory = path.slice(0, slash + 1)
      const name = path.slice(slash + 1)
      const dot = name.lastIndexOf(".")
      const stem = dot > 0 ? name.slice(0, dot) : name
      const extension = dot > 0 ? name.slice(dot) : ""
      let counter = 2
      candidate = `${directory}${stem} (${counter})${extension}`
      while (used.has(candidate)) {
        counter += 1
        candidate = `${directory}${stem} (${counter})${extension}`
      }
    }
    used.add(candidate)
    result.push(candidate)
  }

  return result
}

/** Broad file categories used to label archive entries. */
export type FileKind =
  | "folder"
  | "pdf"
  | "image"
  | "text"
  | "document"
  | "sheet"
  | "audio"
  | "video"
  | "archive"
  | "code"
  | "file"

const KIND_BY_EXTENSION: Record<string, FileKind> = {
  pdf: "pdf",
  png: "image",
  jpg: "image",
  jpeg: "image",
  gif: "image",
  webp: "image",
  svg: "image",
  bmp: "image",
  ico: "image",
  avif: "image",
  heic: "image",
  txt: "text",
  md: "text",
  log: "text",
  rtf: "text",
  doc: "document",
  docx: "document",
  odt: "document",
  ppt: "document",
  pptx: "document",
  odp: "document",
  xls: "sheet",
  xlsx: "sheet",
  ods: "sheet",
  csv: "sheet",
  tsv: "sheet",
  mp3: "audio",
  wav: "audio",
  ogg: "audio",
  m4a: "audio",
  flac: "audio",
  aac: "audio",
  mp4: "video",
  mkv: "video",
  avi: "video",
  mov: "video",
  webm: "video",
  flv: "video",
  wmv: "video",
  zip: "archive",
  rar: "archive",
  "7z": "archive",
  tar: "archive",
  gz: "archive",
  bz2: "archive",
  xz: "archive",
  iso: "archive",
  js: "code",
  ts: "code",
  jsx: "code",
  tsx: "code",
  json: "code",
  html: "code",
  css: "code",
  py: "code",
  java: "code",
  c: "code",
  cpp: "code",
  h: "code",
  php: "code",
  sh: "code",
  xml: "code",
  yml: "code",
  yaml: "code",
  toml: "code",
}

/** Classifies a file by its extension (unknown extensions become `"file"`). */
export function fileKind(path: string): FileKind {
  const name = path.slice(path.lastIndexOf("/") + 1)
  const dot = name.lastIndexOf(".")
  if (dot <= 0) return name.endsWith("/") ? "folder" : "file"
  return KIND_BY_EXTENSION[name.slice(dot + 1).toLowerCase()] ?? "file"
}

/**
 * Business logic for the ZIP Creator tool.
 *
 * Files are read and packed in the browser; nothing is uploaded. This module
 * stays free of DOM rendering so it can be unit tested with `node --test`.
 */
const FILE_CHUNK_SIZE = 1024 * 1024
const YIELD_INTERVAL_MS = 16

/** Largest combined size the tool agrees to pack in one run. */
export const MAX_CREATE_BYTES = 300 * 1024 * 1024

export type CompressionLevel = "store" | "fast" | "normal" | "best"

/** User-facing compression choices, in the order they are offered. */
export const COMPRESSION_LEVELS = [
  {
    id: "store",
    labelKey: "zipCreator.levelStore",
    descriptionKey: "zipCreator.levelStoreDesc",
  },
  {
    id: "fast",
    labelKey: "zipCreator.levelFast",
    descriptionKey: "zipCreator.levelFastDesc",
  },
  {
    id: "normal",
    labelKey: "zipCreator.levelNormal",
    descriptionKey: "zipCreator.levelNormalDesc",
  },
  {
    id: "best",
    labelKey: "zipCreator.levelBest",
    descriptionKey: "zipCreator.levelBestDesc",
  },
] as const

/** The DEFLATE level behind each user-facing choice. */
const DEFLATE_LEVEL: Record<CompressionLevel, 0 | 1 | 6 | 9> = {
  store: 0,
  fast: 1,
  normal: 6,
  best: 9,
}

export interface ZipSourceEntry {
  file: File
  /** Path used inside the archive, including folders for folder uploads. */
  archiveName: string
}

export interface ZipProgress {
  phase: "reading" | "compressing"
  /** Progress inside the current phase, from 0 to 100. */
  percent: number
}

export interface CreateZipOptions {
  level: CompressionLevel
  signal?: AbortSignal
  onProgress?: (progress: ZipProgress) => void
}

export interface ZipArchive {
  blob: Blob
  size: number
  entryCount: number
}

/**
 * The archive path for a picked file. Folder uploads keep their folder
 * structure; unsafe names fall back to the plain file name.
 */
export function archiveNameFor(file: File): string {
  const relative = file.webkitRelativePath || file.name
  return sanitizeZipPath(relative) ?? sanitizeZipPath(file.name) ?? "file"
}

/**
 * Renames duplicate archive paths so no entry can overwrite another one.
 * The input array is never modified.
 */
export function dedupeArchiveNames(
  sources: readonly ZipSourceEntry[]
): ZipSourceEntry[] {
  const unique = dedupeZipPaths(sources.map((source) => source.archiveName))
  return sources.map((source, index) => ({
    ...source,
    archiveName: unique[index],
  }))
}

/**
 * How much smaller the archive is, as a whole-number percentage. Returns
 * `null` when the archive is not smaller than the source files, because a
 * savings figure that does not exist should never be shown.
 */
export function compressionPercent(
  original: number,
  zipped: number
): number | null {
  if (original <= 0 || zipped >= original) return null
  return Math.round(((original - zipped) / original) * 100)
}

/**
 * Reads files in bounded chunks and packs them into a ZIP archive. DEFLATE
 * uses fflate's worker-backed compressor so large files do not block the UI.
 */
export async function createZipArchive(
  sources: readonly ZipSourceEntry[],
  options: CreateZipOptions
): Promise<ZipArchive> {
  const { level, signal, onProgress } = options
  if (!sources.length) throw new Error("No files to pack")

  onProgress?.({ phase: "reading", percent: 0 })
  const { Zip, AsyncZipDeflate, ZipDeflate, ZipPassThrough } = await import("fflate")
  const chunks: Uint8Array[] = []
  let failure: Error | null = null
  let finishArchive: (() => void) | undefined
  let failArchive: ((error: Error) => void) | undefined
  const archiveFinished = new Promise<void>((resolve, reject) => {
    finishArchive = resolve
    failArchive = reject
  })
  const archive = new Zip((error, chunk, final) => {
    if (error) {
      failure = error
      failArchive?.(error)
    } else if (chunk) {
      chunks.push(chunk)
    }
    if (final) finishArchive?.()
  })
  const totalBytes = sources.reduce((total, source) => total + source.file.size, 0)
  let bytesRead = 0

  try {
    for (const source of sources) {
      throwIfAborted(signal)
      const entry =
        level === "store"
          ? new ZipPassThrough(source.archiveName)
          : typeof Worker === "undefined"
            ? new ZipDeflate(source.archiveName, {
                level: DEFLATE_LEVEL[level],
              })
            : new AsyncZipDeflate(source.archiveName, {
                level: DEFLATE_LEVEL[level],
              })
      archive.add(entry)
      await pushFileChunks(source.file, entry.push.bind(entry), signal, (read) => {
        bytesRead += read
        onProgress?.({
          phase: "compressing",
          percent: totalBytes === 0 ? 100 : progressPercent(bytesRead, totalBytes),
        })
      })
    }
    throwIfAborted(signal)
    archive.end()
    await archiveFinished
    if (failure) throw failure
  } catch (error) {
    archive.terminate()
    throw error
  }

  return {
    blob: new Blob(
      chunks as Uint8Array<ArrayBuffer>[],
      { type: "application/zip" }
    ),
    size: chunks.reduce((total, chunk) => total + chunk.length, 0),
    entryCount: sources.length,
  }
}

function throwIfAborted(signal: AbortSignal | undefined): void {
  if (signal?.aborted) throw new Error("Archive creation was cancelled")
}

function progressPercent(done: number, total: number): number {
  return total === 0 ? 100 : Math.round((done / total) * 100)
}

function sanitizeZipPath(rawPath: string): string | null {
  const unified = rawPath.replace(/\\/g, "/")
  const segments: string[] = []
  for (const segment of unified.split("/")) {
    if (!segment || segment === ".") continue
    if (segment === ".." || segment.includes("\0")) return null
    if (segments.length === 0 && /^[a-zA-Z]:$/.test(segment)) return null
    segments.push(segment)
  }
  return segments.length ? segments.join("/") : null
}

function dedupeZipPaths(paths: readonly string[]): string[] {
  const used = new Set<string>()
  return paths.map((path) => {
    let candidate = path
    if (used.has(candidate.toLowerCase())) {
      const slash = path.lastIndexOf("/")
      const directory = path.slice(0, slash + 1)
      const name = path.slice(slash + 1)
      const dot = name.lastIndexOf(".")
      const stem = dot > 0 ? name.slice(0, dot) : name
      const extension = dot > 0 ? name.slice(dot) : ""
      let counter = 2
      candidate = `${directory}${stem} (${counter})${extension}`
      while (used.has(candidate.toLowerCase())) {
        counter += 1
        candidate = `${directory}${stem} (${counter})${extension}`
      }
    }
    used.add(candidate.toLowerCase())
    return candidate
  })
}

async function pushFileChunks(
  file: File,
  push: (chunk: Uint8Array, final?: boolean) => void,
  signal: AbortSignal | undefined,
  onRead: (bytes: number) => void
): Promise<void> {
  let nextYield = Date.now() + YIELD_INTERVAL_MS
  const yieldToUiWhenNeeded = async () => {
    if (Date.now() >= nextYield) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
      nextYield = Date.now() + YIELD_INTERVAL_MS
    }
  }

  if (typeof file.stream === "function") {
    const reader = file.stream().getReader()
    try {
      while (true) {
        throwIfAborted(signal)
        const { done, value } = await reader.read()
        if (done) break
        push(value)
        onRead(value.byteLength)
        await yieldToUiWhenNeeded()
      }
      push(new Uint8Array(), true)
    } finally {
      reader.releaseLock()
    }
    return
  }

  for (let offset = 0; offset < file.size; offset += FILE_CHUNK_SIZE) {
    throwIfAborted(signal)
    const bytes = new Uint8Array(
      await file.slice(offset, offset + FILE_CHUNK_SIZE).arrayBuffer()
    )
    push(bytes, offset + FILE_CHUNK_SIZE >= file.size)
    onRead(bytes.byteLength)
    await yieldToUiWhenNeeded()
  }
  if (file.size === 0) push(new Uint8Array(), true)
}


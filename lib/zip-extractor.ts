/**
 * Client-side ZIP inspection and extraction.
 *
 * The archive bytes come from the caller and never leave the device. This
 * module deliberately avoids DOM APIs so it can be unit tested with
 * `node --test`; downloads and progress bars live in the React layer.
 */
import { fileKind, sanitizeZipPath, zipFiles } from "./zip.ts"

/** Largest archive the tool agrees to load into browser memory. */
export const MAX_ARCHIVE_BYTES = 200 * 1024 * 1024
/** Largest total uncompressed size the tool agrees to extract in one run. */
export const MAX_EXTRACT_BYTES = 400 * 1024 * 1024

/** Keeps a single extraction pass small enough to stay responsive. */
const BATCH_MAX_FILES = 64
const BATCH_MAX_BYTES = 16 * 1024 * 1024

type UnzipSync = typeof import("fflate").unzipSync

export type ArchiveErrorCode = "empty" | "tooLarge" | "notZip" | "corrupt"

/** Raised when an archive cannot be read; `code` selects the message. */
export class ArchiveReadError extends Error {
  readonly code: ArchiveErrorCode

  constructor(code: ArchiveErrorCode, message: string) {
    super(message)
    this.name = "ArchiveReadError"
    this.code = code
  }
}

export interface ArchiveEntry {
  /** Index of the entry inside the archive. */
  id: number
  /** Path exactly as stored in the archive. */
  path: string
  /** Sanitized, collision-free path used when extracting (`null` = rejected). */
  safePath: string | null
  /** How many times `path` already appeared before this entry. */
  occurrence: number
  isDirectory: boolean
  compressedSize: number
  uncompressedSize: number
  /** ZIP compression method: 0 = stored, 8 = deflate. */
  compression: number
  /** True when this entry can actually be extracted by this tool. */
  extractable: boolean
  kind: ReturnType<typeof fileKind>
}

export interface ArchiveFolder {
  path: string
  name: string
  files: ArchiveEntry[]
  folders: ArchiveFolder[]
  /** Every file id in this subtree, used for folder selection. */
  fileIds: number[]
  /** Total uncompressed size of this subtree. */
  size: number
}

export interface ExtractedFile {
  id: number
  /** Output path (sanitized and unique). */
  path: string
  bytes: Uint8Array
}

export type ExtractionFailureReason = "unsafe" | "unsupported" | "failed"

export interface ExtractionFailure {
  id: number
  path: string
  reason: ExtractionFailureReason
}

/** True when the bytes start with one of the ZIP signatures. */
export function hasZipSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return false
  const third = bytes[2]
  const fourth = bytes[3]
  return (
    (third === 3 && fourth === 4) || // local file header
    (third === 5 && fourth === 6) || // end of central directory (empty archive)
    (third === 7 && fourth === 8) // spanned archive
  )
}

/**
 * Reads the archive directory without decompressing a single file.
 *
 * `unzipSync` only parses the central directory when the filter rejects every
 * entry, so previews stay cheap even for large archives.
 */
export async function readArchiveEntries(
  bytes: Uint8Array
): Promise<ArchiveEntry[]> {
  if (bytes.length === 0) {
    throw new ArchiveReadError("empty", "The archive file is empty")
  }
  if (bytes.length > MAX_ARCHIVE_BYTES) {
    throw new ArchiveReadError(
      "tooLarge",
      `The archive is larger than ${MAX_ARCHIVE_BYTES} bytes`
    )
  }
  if (!hasZipSignature(bytes)) {
    throw new ArchiveReadError(
      "notZip",
      "The file does not start with a ZIP signature"
    )
  }

  const { unzipSync } = await import("fflate")
  const entries: ArchiveEntry[] = []
  const occurrences = new Map<string, number>()

  try {
    unzipSync(bytes, {
      filter: (info) => {
        const occurrence = occurrences.get(info.name) ?? 0
        occurrences.set(info.name, occurrence + 1)
        const unixType = (info.attrs >>> 16) & 0xf000
        const isDirectory =
          info.name.endsWith("/") ||
          info.name.endsWith("\\") ||
          unixType === 0x4000
        entries.push({
          id: entries.length,
          path: info.name,
          safePath: sanitizeZipPath(info.name),
          occurrence,
          isDirectory,
          compressedSize: info.size,
          uncompressedSize: info.originalSize,
          compression: info.compression,
          extractable: false,
          kind: isDirectory ? "folder" : fileKind(info.name),
        })
        return false // the preview never decompresses anything
      },
    })
  } catch (error) {
    throw new ArchiveReadError(
      "corrupt",
      error instanceof Error ? error.message : "Unreadable archive"
    )
  }

  assignUniquePaths(entries)
  for (const entry of entries) {
    entry.extractable =
      !entry.isDirectory &&
      entry.safePath !== null &&
      (entry.compression === 0 || entry.compression === 8)
  }
  return entries
}

/**
 * Gives every entry a path that is both safe and unique, so two entries can
 * never overwrite each other and a renamed entry cannot shadow a folder.
 */
function assignUniquePaths(entries: ArchiveEntry[]): void {
  const owners = new Map<string, "file" | "dir">()
  for (const entry of entries) {
    if (!entry.safePath) continue
    const kind = entry.isDirectory ? "dir" : "file"
    const segments = entry.safePath.split("/")
    const parents: string[] = []
    let unsafeParent = false
    for (const segment of segments.slice(0, -1)) {
      parents.push(segment)
      const parentPath = parents.join("/")
      const parentKey = parentPath.toLowerCase()
      if (owners.get(parentKey) === "file") {
        unsafeParent = true
        break
      }
      if (!owners.has(parentKey)) owners.set(parentKey, "dir")
    }
    if (unsafeParent) {
      entry.safePath = null
      continue
    }

    const pathKey = entry.safePath.toLowerCase()
    const owner = owners.get(pathKey)
    if (!owner) {
      owners.set(pathKey, kind)
      continue
    }
    // The same folder listed twice is harmless: it is still one folder.
    if (kind === "dir" && owner === "dir") continue
    entry.safePath = claimUniquePath(owners, entry.safePath, kind)
  }
}

function claimUniquePath(
  owners: Map<string, "file" | "dir">,
  path: string,
  kind: "file" | "dir"
): string {
  const slash = path.lastIndexOf("/")
  const directory = path.slice(0, slash + 1)
  const name = path.slice(slash + 1)
  const dot = name.lastIndexOf(".")
  const stem = dot > 0 ? name.slice(0, dot) : name
  const extension = dot > 0 ? name.slice(dot) : ""

  let counter = 2
  let candidate = `${directory}${stem} (${counter})${extension}`
  while (owners.has(candidate.toLowerCase())) {
    counter += 1
    candidate = `${directory}${stem} (${counter})${extension}`
  }
  owners.set(candidate.toLowerCase(), kind)
  return candidate
}

/** Builds the folder tree used by the preview, plus rejected entries. */
export function buildArchiveTree(entries: readonly ArchiveEntry[]): {
  root: ArchiveFolder
  skipped: ArchiveEntry[]
} {
  const root: ArchiveFolder = {
    path: "",
    name: "",
    files: [],
    folders: [],
    fileIds: [],
    size: 0,
  }
  const index = new Map<string, ArchiveFolder>([["", root]])
  const skipped: ArchiveEntry[] = []

  for (const entry of entries) {
    if (!entry.safePath) {
      skipped.push(entry)
      continue
    }
    if (entry.isDirectory) {
      ensureFolder(index, root, entry.safePath)
      continue
    }
    const slash = entry.safePath.lastIndexOf("/")
    const folderPath = slash === -1 ? "" : entry.safePath.slice(0, slash)
    ensureFolder(index, root, folderPath).files.push(entry)
  }

  finaliseFolder(root)
  return { root, skipped }
}

function ensureFolder(
  index: Map<string, ArchiveFolder>,
  root: ArchiveFolder,
  path: string
): ArchiveFolder {
  const existing = index.get(path)
  if (existing) return existing

  const slash = path.lastIndexOf("/")
  const parentPath = slash === -1 ? "" : path.slice(0, slash)
  const parent = path === "" ? root : ensureFolder(index, root, parentPath)
  const folder: ArchiveFolder = {
    path,
    name: path.slice(slash + 1),
    files: [],
    folders: [],
    fileIds: [],
    size: 0,
  }
  parent.folders.push(folder)
  index.set(path, folder)
  return folder
}

function finaliseFolder(folder: ArchiveFolder): void {
  const collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base",
  })
  folder.folders.sort((a, b) => collator.compare(a.name, b.name))
  folder.files.sort((a, b) =>
    collator.compare(a.safePath ?? a.path, b.safePath ?? b.path)
  )

  const ids: number[] = []
  let size = 0
  for (const file of folder.files) {
    ids.push(file.id)
    size += file.uncompressedSize
  }
  for (const child of folder.folders) {
    finaliseFolder(child)
    for (const id of child.fileIds) ids.push(id)
    size += child.size
  }
  folder.fileIds = ids
  folder.size = size
}

/** Every folder path in the tree, used to expand the preview by default. */
export function collectFolderPaths(folder: ArchiveFolder): string[] {
  const paths: string[] = []
  const walk = (node: ArchiveFolder) => {
    for (const child of node.folders) {
      paths.push(child.path)
      walk(child)
    }
  }
  walk(folder)
  return paths
}

export interface ArchiveVisibility {
  /** Ids of the files the query should reveal. */
  files: Set<number>
  /** Paths of the folders the query should reveal. */
  folders: Set<string>
}

/**
 * Which entries a search query should show.
 *
 * Matching runs on full paths, so searching a folder name reveals every file
 * inside it. A folder stays visible while any file below it matches, which
 * keeps the tree structure intact while filtering.
 */
export function filterArchiveTree(
  root: ArchiveFolder,
  query: string
): ArchiveVisibility {
  const visible: ArchiveVisibility = { files: new Set(), folders: new Set() }
  const needle = query.trim().toLowerCase()

  if (!needle) {
    const walkAll = (folder: ArchiveFolder) => {
      for (const file of folder.files) visible.files.add(file.id)
      for (const child of folder.folders) {
        visible.folders.add(child.path)
        walkAll(child)
      }
    }
    walkAll(root)
    return visible
  }

  const walk = (folder: ArchiveFolder): boolean => {
    if (folder.path && folder.path.toLowerCase().includes(needle)) {
      addSubtree(folder, visible)
      return true
    }

    let anyMatch = false
    for (const file of folder.files) {
      if (file.path.toLowerCase().includes(needle)) {
        visible.files.add(file.id)
        anyMatch = true
      }
    }
    for (const child of folder.folders) {
      if (walk(child)) anyMatch = true
    }
    if (anyMatch) visible.folders.add(folder.path)
    return anyMatch
  }
  walk(root)
  return visible
}

function addSubtree(folder: ArchiveFolder, visible: ArchiveVisibility): void {
  visible.folders.add(folder.path)
  for (const file of folder.files) visible.files.add(file.id)
  for (const child of folder.folders) addSubtree(child, visible)
}

/**
 * Counts the topmost folders whose files are all selected, so selecting one
 * folder reports one folder instead of every folder inside it.
 */
export function selectedFolderCount(
  root: ArchiveFolder,
  isSelected: (id: number) => boolean,
  isEligible: (id: number) => boolean = () => true
): number {
  let count = 0
  const walk = (folder: ArchiveFolder) => {
    for (const child of folder.folders) {
      const eligibleIds = child.fileIds.filter(isEligible)
      if (eligibleIds.length > 0 && eligibleIds.every(isSelected)) {
        count += 1
      } else {
        walk(child)
      }
    }
  }
  walk(root)
  return count
}

/** Total uncompressed size of the given entries. */
export function sumUncompressed(entries: readonly ArchiveEntry[]): number {
  let total = 0
  for (const entry of entries) total += entry.uncompressedSize
  return total
}

function selectionKey(path: string, occurrence: number): string {
  return `${path} ${occurrence}`
}

/** Lets the browser paint between batches so progress stays visible. */
function yieldToUi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

/**
 * Decompresses the selected entries, preserving folders and file names.
 *
 * Work is split into small batches that each yield to the event loop, which
 * keeps the page responsive and drives the progress bar. Duplicate paths are
 * split across batches (one occurrence per batch) because a pass can only hold
 * one value per key, and a failing batch is retried entry by entry so a single
 * damaged file does not lose the rest.
 */
export async function extractArchiveEntries(
  bytes: Uint8Array,
  entries: readonly ArchiveEntry[],
  onProgress?: (done: number, total: number) => void
): Promise<{ files: ExtractedFile[]; failures: ExtractionFailure[] }> {
  const { unzipSync } = await import("fflate")
  const files: ExtractedFile[] = []
  const failures: ExtractionFailure[] = []
  const extractable: ArchiveEntry[] = []

  for (const entry of entries) {
    if (entry.isDirectory) continue
    if (!entry.safePath) {
      failures.push({ id: entry.id, path: entry.path, reason: "unsafe" })
    } else if (!entry.extractable) {
      failures.push({ id: entry.id, path: entry.path, reason: "unsupported" })
    } else {
      extractable.push(entry)
    }
  }

  const total = extractable.length
  let done = 0
  onProgress?.(0, total)

  for (const batch of planBatches(extractable)) {
    const byPath = new Map(batch.map((entry) => [entry.path, entry]))
    const wanted = new Set(
      batch.map((entry) => selectionKey(entry.path, entry.occurrence))
    )
    const occurrences = new Map<string, number>()

    let result: Record<string, Uint8Array>
    try {
      result = unzipSelected(unzipSync, bytes, wanted, occurrences)
    } catch {
      for (const entry of batch) {
        const safePath = entry.safePath
        if (!safePath) {
          failures.push({ id: entry.id, path: entry.path, reason: "unsafe" })
        } else {
          try {
            const data = unzipSingle(unzipSync, bytes, entry)
            files.push({ id: entry.id, path: safePath, bytes: data })
          } catch {
            failures.push({ id: entry.id, path: entry.path, reason: "failed" })
          }
        }
        done += 1
        onProgress?.(done, total)
      }
      continue
    }

    const found = new Set<string>()
    for (const [path, data] of Object.entries(result)) {
      const entry = byPath.get(path)
      const safePath = entry?.safePath
      if (!entry || !safePath) continue
      found.add(path)
      files.push({ id: entry.id, path: safePath, bytes: data })
    }
    for (const entry of batch) {
      if (!found.has(entry.path)) {
        failures.push({ id: entry.id, path: entry.path, reason: "failed" })
      }
    }

    done += batch.length
    onProgress?.(done, total)
    await yieldToUi()
  }

  return { files, failures }
}

/** Splits entries into responsive batches with unique paths per batch. */
function planBatches(entries: readonly ArchiveEntry[]): ArchiveEntry[][] {
  const batches: ArchiveEntry[][] = []
  let current: ArchiveEntry[] = []
  let currentBytes = 0
  const currentPaths = new Set<string>()

  const flush = () => {
    if (current.length === 0) return
    batches.push(current)
    current = []
    currentBytes = 0
    currentPaths.clear()
  }

  for (const entry of entries) {
    if (
      current.length >= BATCH_MAX_FILES ||
      currentBytes + entry.uncompressedSize > BATCH_MAX_BYTES
    ) {
      flush()
    }
    // Two occurrences of one path must not share a pass: the second would
    // overwrite the first in the result object.
    if (currentPaths.has(entry.path)) flush()
    current.push(entry)
    currentPaths.add(entry.path)
    currentBytes += Math.max(entry.uncompressedSize, 0)
  }
  flush()

  return batches
}

/** One synchronous extraction pass over the wanted (path, occurrence) pairs. */
function unzipSelected(
  unzipSync: UnzipSync,
  bytes: Uint8Array,
  wanted: ReadonlySet<string>,
  occurrences: Map<string, number>
): Record<string, Uint8Array> {
  return unzipSync(bytes, {
    filter: (info) => {
      const seen = occurrences.get(info.name) ?? 0
      occurrences.set(info.name, seen + 1)
      return wanted.has(selectionKey(info.name, seen))
    },
  })
}

/** Extracts exactly one entry, used to isolate a damaged file. */
function unzipSingle(
  unzipSync: UnzipSync,
  bytes: Uint8Array,
  entry: ArchiveEntry
): Uint8Array {
  const occurrences = new Map<string, number>()
  const key = selectionKey(entry.path, entry.occurrence)
  const result = unzipSync(bytes, {
    filter: (info) => {
      const seen = occurrences.get(info.name) ?? 0
      occurrences.set(info.name, seen + 1)
      return selectionKey(info.name, seen) === key
    },
  })
  const data = result[entry.path]
  if (!data) throw new Error("Entry missing from archive")
  return data
}

/**
 * Packs extracted files into a new ZIP, keeping their folder structure.
 *
 * Entries are stored rather than recompressed: the bytes were just inflated,
 * so re-deflating them would only block the main thread for the same result.
 */
export function packExtractedFiles(
  files: readonly { path: string; bytes: Uint8Array }[]
): Promise<Uint8Array> {
  return zipFiles(
    files.map((file) => ({ name: file.path, bytes: file.bytes })),
    0
  )
}

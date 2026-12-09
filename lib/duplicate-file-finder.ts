export const HASH_CHUNK_BYTES = 1024 * 1024
export const WEB_CRYPTO_FILE_LIMIT = 16 * 1024 * 1024

export type MatchReason = "filename" | "size"
export type MatchKind = "exact" | "possible"
export type DuplicateFilter = "all" | MatchKind
export type DuplicateSort = "name" | "size" | "group"

export interface FinderFile {
  id: number
  file: File
}

export interface HashedFile {
  id: number
  file: File
  hash: string | null
  hashError: boolean
}

export interface DuplicateGroup {
  id: string
  kind: MatchKind
  files: HashedFile[]
  hash: string | null
  reasons: MatchReason[]
}

export interface HashProgress {
  fileId: number
  fileName: string
  fileBytes: number
  fileBytesRead: number
  filesDone: number
  filesTotal: number
  bytesDone: number
  bytesTotal: number
}

export class HashCancelledError extends Error {
  constructor() {
    super("File hashing was cancelled")
    this.name = "HashCancelledError"
  }
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
])

function rotateRight(value: number, amount: number): number {
  return (value >>> amount) | (value << (32 - amount))
}

/** Incremental SHA-256 used for files larger than Web Crypto's one-shot limit. */
class Sha256Stream {
  private readonly state = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ])
  private readonly block = new Uint8Array(64)
  private readonly schedule = new Uint32Array(64)
  private buffered = 0
  private length = 0

  update(bytes: Uint8Array): void {
    this.length += bytes.byteLength
    let offset = 0
    while (offset < bytes.length) {
      const count = Math.min(64 - this.buffered, bytes.length - offset)
      this.block.set(bytes.subarray(offset, offset + count), this.buffered)
      this.buffered += count
      offset += count
      if (this.buffered === 64) {
        this.compress()
        this.buffered = 0
      }
    }
  }

  digest(): string {
    this.block[this.buffered++] = 0x80
    if (this.buffered > 56) {
      this.block.fill(0, this.buffered)
      this.compress()
      this.buffered = 0
    }
    this.block.fill(0, this.buffered, 56)
    const view = new DataView(this.block.buffer)
    view.setUint32(56, Math.floor(this.length / 0x20000000) >>> 0, false)
    view.setUint32(60, (this.length * 8) >>> 0, false)
    this.compress()
    return Array.from(this.state, (word) => word.toString(16).padStart(8, "0")).join("")
  }

  private compress(): void {
    const view = new DataView(this.block.buffer)
    const words = this.schedule
    for (let index = 0; index < 16; index += 1) words[index] = view.getUint32(index * 4, false)
    for (let index = 16; index < 64; index += 1) {
      const previous15 = words[index - 15] ?? 0
      const previous2 = words[index - 2] ?? 0
      const small0 = rotateRight(previous15, 7) ^ rotateRight(previous15, 18) ^ (previous15 >>> 3)
      const small1 = rotateRight(previous2, 17) ^ rotateRight(previous2, 19) ^ (previous2 >>> 10)
      words[index] = ((words[index - 16] ?? 0) + small0 + (words[index - 7] ?? 0) + small1) >>> 0
    }

    let a = this.state[0] ?? 0
    let b = this.state[1] ?? 0
    let c = this.state[2] ?? 0
    let d = this.state[3] ?? 0
    let e = this.state[4] ?? 0
    let f = this.state[5] ?? 0
    let g = this.state[6] ?? 0
    let h = this.state[7] ?? 0
    for (let index = 0; index < 64; index += 1) {
      const big1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25)
      const choose = (e & f) ^ (~e & g)
      const first = (h + big1 + choose + (SHA256_K[index] ?? 0) + (words[index] ?? 0)) >>> 0
      const big0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22)
      const majority = (a & b) ^ (a & c) ^ (b & c)
      const second = (big0 + majority) >>> 0
      h = g
      g = f
      f = e
      e = (d + first) >>> 0
      d = c
      c = b
      b = a
      a = (first + second) >>> 0
    }
    this.state[0] = ((this.state[0] ?? 0) + a) >>> 0
    this.state[1] = ((this.state[1] ?? 0) + b) >>> 0
    this.state[2] = ((this.state[2] ?? 0) + c) >>> 0
    this.state[3] = ((this.state[3] ?? 0) + d) >>> 0
    this.state[4] = ((this.state[4] ?? 0) + e) >>> 0
    this.state[5] = ((this.state[5] ?? 0) + f) >>> 0
    this.state[6] = ((this.state[6] ?? 0) + g) >>> 0
    this.state[7] = ((this.state[7] ?? 0) + h) >>> 0
  }
}

export interface HashFileOptions {
  signal?: AbortSignal
  forceStreaming?: boolean
  onProgress?: (bytesRead: number, totalBytes: number) => void
}

/** Uses Web Crypto for smaller files and bounded, incremental SHA-256 reads for larger ones. */
export async function hashFileSha256(file: File, options: HashFileOptions = {}): Promise<string> {
  const { signal, onProgress, forceStreaming = false } = options
  throwIfCancelled(signal)
  const subtle = globalThis.crypto?.subtle
  if (!forceStreaming && subtle && file.size <= WEB_CRYPTO_FILE_LIMIT) {
    try {
      const bytes = await file.arrayBuffer()
      throwIfCancelled(signal)
      onProgress?.(file.size, file.size)
      const digest = await subtle.digest("SHA-256", bytes)
      throwIfCancelled(signal)
      return bytesToHex(new Uint8Array(digest))
    } catch (error) {
      if (error instanceof HashCancelledError) throw error
      // Fall through to the streaming implementation if this browser's subtle API fails.
    }
  }

  const sha = new Sha256Stream()
  for (let offset = 0; offset < file.size; offset += HASH_CHUNK_BYTES) {
    throwIfCancelled(signal)
    const bytes = new Uint8Array(await file.slice(offset, Math.min(offset + HASH_CHUNK_BYTES, file.size)).arrayBuffer())
    throwIfCancelled(signal)
    sha.update(bytes)
    onProgress?.(Math.min(offset + bytes.byteLength, file.size), file.size)
    await yieldToBrowser()
  }
  throwIfCancelled(signal)
  return sha.digest()
}

export interface FileHashScanResult {
  files: HashedFile[]
  hashCount: number
}

/** Hashes only same-size candidates, one file at a time, to avoid needless reads and memory peaks. */
export async function scanFileHashes(
  files: readonly FinderFile[],
  onProgress?: (progress: HashProgress) => void,
  signal?: AbortSignal
): Promise<FileHashScanResult> {
  const bySize = new Map<number, FinderFile[]>()
  for (const item of files) {
    const bucket = bySize.get(item.file.size) ?? []
    bucket.push(item)
    bySize.set(item.file.size, bucket)
  }
  const candidates = [...bySize.values()].filter((bucket) => bucket.length > 1).flat()
  const bytesTotal = candidates.reduce((total, item) => total + item.file.size, 0)
  let bytesDone = 0
  let filesDone = 0
  const hashes = new Map<number, { hash: string | null; hashError: boolean }>()

  for (const item of candidates) {
    throwIfCancelled(signal)
    try {
      const hash = await hashFileSha256(item.file, {
        signal,
        onProgress: (fileBytesRead) => onProgress?.({
          fileId: item.id,
          fileName: item.file.name,
          fileBytes: item.file.size,
          fileBytesRead,
          filesDone,
          filesTotal: candidates.length,
          bytesDone,
          bytesTotal,
        }),
      })
      hashes.set(item.id, { hash, hashError: false })
    } catch (error) {
      if (error instanceof HashCancelledError || signal?.aborted) throw new HashCancelledError()
      hashes.set(item.id, { hash: null, hashError: true })
    }
    bytesDone += item.file.size
    filesDone += 1
    onProgress?.({
      fileId: item.id,
      fileName: item.file.name,
      fileBytes: item.file.size,
      fileBytesRead: item.file.size,
      filesDone,
      filesTotal: candidates.length,
      bytesDone,
      bytesTotal,
    })
  }

  return {
    files: files.map((item) => ({
      ...item,
      hash: hashes.get(item.id)?.hash ?? null,
      hashError: hashes.get(item.id)?.hashError ?? false,
    })),
    hashCount: candidates.length,
  }
}

export function findDuplicateGroups(files: readonly HashedFile[]): DuplicateGroup[] {
  const exactByHash = new Map<string, HashedFile[]>()
  for (const item of files) {
    if (!item.hash) continue
    const bucket = exactByHash.get(item.hash) ?? []
    bucket.push(item)
    exactByHash.set(item.hash, bucket)
  }

  const exactGroups: DuplicateGroup[] = []
  const exactIds = new Set<number>()
  for (const [hash, bucket] of exactByHash) {
    if (bucket.length < 2) continue
    bucket.forEach((item) => exactIds.add(item.id))
    exactGroups.push({ id: `exact:${hash}`, kind: "exact", files: bucket, hash, reasons: [] })
  }

  // Include confirmed copies in property clusters too, so a non-exact file that
  // shares a name or size with an exact group remains visible as a possible match.
  const possibleFiles = files
  const parent = possibleFiles.map((_item, index) => index)
  const find = (index: number): number => {
    const parentIndex = parent[index]
    if (parentIndex === undefined) return index
    if (parentIndex !== index) parent[index] = find(parentIndex)
    return parent[index] ?? index
  }
  const union = (left: number, right: number) => {
    const leftRoot = find(left)
    const rightRoot = find(right)
    if (leftRoot !== rightRoot) parent[rightRoot] = leftRoot
  }
  const connectBuckets = (buckets: Map<string, number[]>) => {
    for (const members of buckets.values()) {
      if (members.length < 2) continue
      const first = members[0]
      if (first === undefined) continue
      for (const member of members.slice(1)) union(first, member)
    }
  }
  const nameBuckets = new Map<string, number[]>()
  const sizeBuckets = new Map<string, number[]>()
  possibleFiles.forEach((item, index) => {
    const name = item.file.name.trim().toLocaleLowerCase("en-US")
    const nameBucket = nameBuckets.get(name) ?? []
    nameBucket.push(index)
    nameBuckets.set(name, nameBucket)
    const size = String(item.file.size)
    const sizeBucket = sizeBuckets.get(size) ?? []
    sizeBucket.push(index)
    sizeBuckets.set(size, sizeBucket)
  })
  connectBuckets(nameBuckets)
  connectBuckets(sizeBuckets)

  const reasonsByRoot = new Map<number, Set<MatchReason>>()
  const assignReasons = (buckets: Map<string, number[]>, reason: MatchReason) => {
    for (const members of buckets.values()) {
      if (members.length < 2) continue
      const root = find(members[0] ?? 0)
      const reasons = reasonsByRoot.get(root) ?? new Set<MatchReason>()
      reasons.add(reason)
      reasonsByRoot.set(root, reasons)
    }
  }
  assignReasons(nameBuckets, "filename")
  assignReasons(sizeBuckets, "size")

  const possibleByRoot = new Map<number, HashedFile[]>()
  possibleFiles.forEach((item, index) => {
    const root = find(index)
    const bucket = possibleByRoot.get(root) ?? []
    bucket.push(item)
    possibleByRoot.set(root, bucket)
  })
  const possibleGroups: DuplicateGroup[] = []
  for (const [root, bucket] of possibleByRoot) {
    if (bucket.length < 2 || !bucket.some((item) => !exactIds.has(item.id))) continue
    possibleGroups.push({
      id: `possible:${bucket.map((item) => item.id).join("-")}`,
      kind: "possible",
      files: bucket,
      hash: null,
      reasons: [...(reasonsByRoot.get(root) ?? new Set<MatchReason>())],
    })
  }
  return [...exactGroups, ...possibleGroups]
}

export function filterAndSortGroups(
  groups: readonly DuplicateGroup[],
  filter: DuplicateFilter,
  sort: DuplicateSort,
  query: string
): DuplicateGroup[] {
  const normalizedQuery = query.trim().toLocaleLowerCase("en-US")
  return groups
    .filter((group) => filter === "all" || group.kind === filter)
    .filter((group) => !normalizedQuery || group.files.some((item) => item.file.name.toLocaleLowerCase("en-US").includes(normalizedQuery)))
    .sort((left, right) => {
      const leftName = left.files[0]?.file.name ?? ""
      const rightName = right.files[0]?.file.name ?? ""
      if (sort === "size") {
        const leftSize = left.files.reduce((largest, item) => Math.max(largest, item.file.size), 0)
        const rightSize = right.files.reduce((largest, item) => Math.max(largest, item.file.size), 0)
        return rightSize - leftSize || leftName.localeCompare(rightName)
      }
      if (sort === "group") return right.files.length - left.files.length || leftName.localeCompare(rightName)
      return leftName.localeCompare(rightName, undefined, { numeric: true, sensitivity: "base" })
    })
}

function throwIfCancelled(signal: AbortSignal | undefined): void {
  if (signal?.aborted) throw new HashCancelledError()
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

async function yieldToBrowser(): Promise<void> {
  await new Promise<void>((resolve) => setTimeout(resolve, 0))
}

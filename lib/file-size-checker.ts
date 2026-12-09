export type SizeSystem = "decimal" | "binary"
export type SizeUnit = "B" | "KB" | "MB" | "GB" | "TB" | "KiB" | "MiB" | "GiB" | "TiB"
export type SizeValue = { unit: SizeUnit; value: number }
export type SortMode = "name" | "smallest" | "largest"

const DECIMAL_UNITS: readonly SizeUnit[] = ["B", "KB", "MB", "GB", "TB"]
const BINARY_UNITS: readonly SizeUnit[] = ["B", "KiB", "MiB", "GiB", "TiB"]

export function sizeBreakdown(bytes: number, system: SizeSystem): SizeValue[] {
  const base = system === "decimal" ? 1000 : 1024
  const units = system === "decimal" ? DECIMAL_UNITS : BINARY_UNITS
  return units.map((unit, index) => ({ unit, value: bytes / base ** index }))
}

export function summarizeSizes(sizes: readonly number[]) {
  if (!sizes.length) return { count: 0, total: 0, average: 0, largest: null, smallest: null }
  const summary = sizes.reduce(
    (result, size) => ({
      total: result.total + size,
      largest: Math.max(result.largest, size),
      smallest: Math.min(result.smallest, size),
    }),
    { total: 0, largest: -Infinity, smallest: Infinity }
  )
  return {
    count: sizes.length,
    ...summary,
    average: summary.total / sizes.length,
  }
}

export function sortFiles<T extends { name: string; size: number }>(
  files: readonly T[],
  mode: SortMode
): T[] {
  return [...files].sort((left, right) => {
    if (mode === "smallest") return left.size - right.size || left.name.localeCompare(right.name)
    if (mode === "largest") return right.size - left.size || left.name.localeCompare(right.name)
    return left.name.localeCompare(right.name, undefined, { numeric: true, sensitivity: "base" })
  })
}

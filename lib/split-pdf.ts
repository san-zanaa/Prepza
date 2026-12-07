export type PageRange = { start: number; end: number }
export type RangeInput = { start: string; end: string }

export function validateRanges(rows: RangeInput[], pages: number): PageRange[] | null {
  if (!rows.length) return null
  const ranges: PageRange[] = []
  for (const row of rows) {
    if (!/^\d+$/.test(row.start) || !/^\d+$/.test(row.end)) return null
    const start = Number(row.start), end = Number(row.end)
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || end < start || end > pages) return null
    if (ranges.some(range => start <= range.end && end >= range.start)) return null
    ranges.push({ start, end })
  }
  return ranges
}

export function groupsBySize(pages: number, size: string): PageRange[] | null {
  if (!/^\d+$/.test(size)) return null
  const count = Number(size)
  if (!Number.isSafeInteger(count) || count < 1 || count > pages) return null
  return Array.from({ length: Math.ceil(pages / count) }, (_, index) => ({
    start: index * count + 1, end: Math.min((index + 1) * count, pages),
  }))
}

export async function loadPdf(file: File) {
  const { PDFDocument } = await import("pdf-lib")
  return PDFDocument.load(await file.arrayBuffer())
}

export async function splitPdf(file: File, ranges: PageRange[], onProgress: (current: number) => void) {
  const { PDFDocument } = await import("pdf-lib")
  const source = await PDFDocument.load(await file.arrayBuffer())
  const outputs: Uint8Array[] = []
  for (const [index, range] of ranges.entries()) {
    onProgress(index + 1)
    const destination = await PDFDocument.create()
    const indices = Array.from({ length: range.end - range.start + 1 }, (_, i) => range.start + i - 1)
    const pages = await destination.copyPages(source, indices)
    pages.forEach(page => destination.addPage(page))
    outputs.push(await destination.save())
  }
  return outputs
}


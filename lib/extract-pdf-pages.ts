/** Copy selected zero-based pages in source order, without changing the input PDF. */
export async function extractPdfPages(file: File, selected: number[]): Promise<Uint8Array> {
  const { PDFDocument } = await import("pdf-lib")
  const source = await PDFDocument.load(await file.arrayBuffer())
  const indices = [...new Set(selected)].sort((a, b) => a - b)
  if (!indices.length || indices.some(index => !Number.isInteger(index) || index < 0 || index >= source.getPageCount())) throw new Error("Invalid page selection")
  const destination = await PDFDocument.create()
  const pages = await destination.copyPages(source, indices)
  for (const page of pages) destination.addPage(page)
  return destination.save()
}

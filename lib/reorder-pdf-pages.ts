/** Copy every zero-based page exactly once, in the requested order. */
export async function reorderPdfPages(file: File, order: number[]): Promise<Uint8Array> {
  const { PDFDocument } = await import("pdf-lib")
  const source = await PDFDocument.load(await file.arrayBuffer())
  const count = source.getPageCount()
  if (order.length !== count || new Set(order).size !== count || order.some(index => !Number.isInteger(index) || index < 0 || index >= count)) throw new Error("Invalid page order")
  const output = await PDFDocument.create()
  const pages = await output.copyPages(source, order)
  for (const page of pages) output.addPage(page)
  return output.save()
}

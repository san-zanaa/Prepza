export async function mergePdfFiles(
  files: File[],
  onProgress: (current: number) => void
): Promise<Uint8Array> {
  const { PDFDocument } = await import("pdf-lib")
  const output = await PDFDocument.create()
  for (const [index, file] of files.entries()) {
    onProgress(index + 1)
    let source
    try {
      source = await PDFDocument.load(await file.arrayBuffer())
    } catch {
      throw new Error(String(index))
    }
    const pages = await output.copyPages(source, source.getPageIndices())
    for (const page of pages) output.addPage(page)
  }
  return output.save()
}

import { PDFDocument } from "pdf-lib"

export type PageSize = "a4" | "letter" | "fit"
export type Orientation = "portrait" | "landscape" | "auto"

/** Embed the original JPEG bytes without recompression, in displayed order. */
export async function imagesToPdf(files: File[], size: PageSize, orientation: Orientation): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  for (const file of files) {
    const image = await pdf.embedJpg(await file.arrayBuffer())
    if (!image.width || !image.height) throw new Error("Invalid JPEG")
    let width = size === "a4" ? 595.28 : size === "letter" ? 612 : image.width * 0.75
    let height = size === "a4" ? 841.89 : size === "letter" ? 792 : image.height * 0.75
    const landscape = orientation === "auto" ? image.width > image.height : orientation === "landscape"
    if ((width > height) !== landscape) [width, height] = [height, width]
    // PDF readers support page dimensions up to 14,400 points reliably.
    const limit = Math.min(1, 14400 / Math.max(width, height))
    width *= limit; height *= limit
    const page = pdf.addPage([width, height])
    const scale = Math.min(width / image.width, height / image.height)
    const drawWidth = image.width * scale, drawHeight = image.height * scale
    page.drawImage(image, { x: (width - drawWidth) / 2, y: (height - drawHeight) / 2, width: drawWidth, height: drawHeight })
  }
  return pdf.save()
}

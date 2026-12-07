import type { PDFDocument } from "pdf-lib"
import { canvasToBlob } from "@/lib/image-processing"
import { renderImage, withImage, type ImageSource } from "./image"

export type PdfSettings = {
  size: "a4" | "letter" | "image"
  orientation: "portrait" | "landscape"
  fit: "fit" | "fill"
}

async function savePdf(document: PDFDocument) {
  const bytes = await document.save()
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" })
}

export async function imagesToPdf(
  images: ImageSource[],
  settings: PdfSettings
) {
  const { PDFDocument, PageSizes } = await import("pdf-lib")
  const document = await PDFDocument.create()
  for (const source of images) {
    const embedded = await withImage(source.file, async (image) => {
      const canvas = renderImage(image, { background: "#ffffff" })
      try {
        const blob = await canvasToBlob(canvas, "image/jpeg", 0.94)
        return document.embedJpg(await blob.arrayBuffer())
      } finally {
        canvas.width = canvas.height = 0
      }
    })
    const paper = settings.size === "a4" ? PageSizes.A4 : PageSizes.Letter
    const size: [number, number] =
      settings.size === "image"
        ? [source.width * 0.75, source.height * 0.75]
        : settings.orientation === "landscape"
          ? [paper[1], paper[0]]
          : [...paper]
    const page = document.addPage(size)
    const scale = (settings.fit === "fill" ? Math.max : Math.min)(
      size[0] / source.width,
      size[1] / source.height
    )
    const width = source.width * scale
    const height = source.height * scale
    page.drawImage(embedded, {
      x: (size[0] - width) / 2,
      y: (size[1] - height) / 2,
      width,
      height,
    })
  }
  return savePdf(document)
}

export async function passportSheet(
  blob: Blob,
  widthMm: number,
  heightMm: number
) {
  const { PDFDocument, PageSizes } = await import("pdf-lib")
  const document = await PDFDocument.create()
  const image = await document.embedJpg(await blob.arrayBuffer())
  const page = document.addPage(PageSizes.A4)
  const width = (widthMm * 72) / 25.4
  const height = (heightMm * 72) / 25.4
  const margin = 24
  const gap = 12

  for (
    let top = margin;
    top + height <= page.getHeight() - margin;
    top += height + gap
  ) {
    for (
      let x = margin;
      x + width <= page.getWidth() - margin;
      x += width + gap
    ) {
      page.drawImage(image, {
        x,
        y: page.getHeight() - top - height,
        width,
        height,
      })
    }
  }
  return savePdf(document)
}

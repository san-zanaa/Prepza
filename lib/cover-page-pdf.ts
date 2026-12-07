import { PDFDocument } from "pdf-lib"

import type { CoverContent, CoverTemplate, CoverType } from "@/lib/cover-page"
import { a4, loadCoverFonts, renderCover } from "@/lib/cover-page-renderer"
import { canvasToBlob, createCanvas } from "@/lib/image-processing"

/** File name used when a cover page PDF is downloaded. */
export function coverPdfFilename(type: CoverType): string {
  return type === "lab"
    ? "lab-report-cover-page.pdf"
    : "assignment-cover-page.pdf"
}

/**
 * Builds the A4 cover page PDF in the browser.
 * Returns `false` when the content does not fit on a single page, otherwise a
 * PDF blob the caller can download and/or preview.
 */
export async function createCoverPdf(
  content: CoverContent,
  template: CoverTemplate,
  logo: HTMLCanvasElement | null
): Promise<Blob | false> {
  await loadCoverFonts(content)
  const canvas = createCanvas(1, 1)
  let png: ArrayBuffer
  try {
    if (!renderCover(canvas, content, template, logo, 300)) return false
    png = await (await canvasToBlob(canvas, "image/png")).arrayBuffer()
  } finally {
    canvas.width = canvas.height = 1
  }

  const pdf = await PDFDocument.create()
  pdf.setTitle(content.topic || content.kind)
  const width = (a4.widthMm * 72) / 25.4
  const height = (a4.heightMm * 72) / 25.4
  const page = pdf.addPage([width, height])
  const image = await pdf.embedPng(png)
  page.drawImage(image, { x: 0, y: 0, width, height })
  return new Blob([new Uint8Array(await pdf.save())], {
    type: "application/pdf",
  })
}

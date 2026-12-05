import { PDFDocument } from "pdf-lib"

import type { CoverContent, CoverTemplate, CoverType } from "@/lib/cover-page"
import { a4, loadCoverFonts, renderCover } from "@/lib/cover-page-renderer"
import { canvasToBlob, createCanvas } from "@/lib/image-processing"
import { downloadBlob } from "@/lib/photo-maker"

export async function downloadCoverPdf(
  content: CoverContent,
  template: CoverTemplate,
  type: CoverType,
  logo: HTMLCanvasElement | null
) {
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
  const blob = new Blob([new Uint8Array(await pdf.save())], {
    type: "application/pdf",
  })
  downloadBlob(
    blob,
    type === "lab" ? "lab-report-cover-page.pdf" : "assignment-cover-page.pdf"
  )
  return true
}

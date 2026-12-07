import { PDFDocument } from "pdf-lib"

export type CropRect = {
  /** left in visual points (top-left origin) */
  x: number
  /** top in visual points (top-left origin) */
  y: number
  /** width in visual points */
  width: number
  /** height in visual points */
  height: number
}

export type PageSize = { width: number; height: number }

function visualToPdfBox(
  crop: CropRect,
  visual: PageSize,
  page: { getSize: () => PageSize; getRotation: () => { angle: number } },
) {
  const rot = ((page.getRotation().angle % 360) + 360) % 360
  const media = page.getSize()
  const vx = crop.x
  const vy = crop.y
  const vw = crop.width
  const vh = crop.height

  // Convert visual top-left box to PDF user space bottom-left.
  switch (rot) {
    case 90:
      // visual width = media.height, visual height = media.width
      return {
        x: vy,
        y: media.height - vx - vw,
        width: vh,
        height: vw,
      }
    case 180:
      return {
        x: media.width - vx - vw,
        y: vy,
        width: vw,
        height: vh,
      }
    case 270:
      // visual width = media.height, visual height = media.width
      return {
        x: media.width - vy - vh,
        y: vx,
        width: vh,
        height: vw,
      }
    case 0:
    default:
      return {
        x: vx,
        y: media.height - vy - vh,
        width: vw,
        height: vh,
      }
  }
}

export async function cropPdf(
  pdfBytes: Uint8Array,
  crops: Record<number, CropRect>,
  visualSizes: Record<number, PageSize>,
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBytes)
  const pages = doc.getPages()

  for (const [key, crop] of Object.entries(crops)) {
    const index = Number(key)
    const page = pages[index]
    const visual = visualSizes[index]
    if (!page || !visual) continue
    const box = visualToPdfBox(crop, visual, page)
    // Clamp to media box to be safe
    const media = page.getSize()
    const x = Math.max(0, Math.min(box.x, media.width))
    const y = Math.max(0, Math.min(box.y, media.height))
    const maxW = Math.max(1, media.width - x)
    const maxH = Math.max(1, media.height - y)
    const width = Math.max(1, Math.min(box.width, maxW))
    const height = Math.max(1, Math.min(box.height, maxH))
    page.setCropBox(x, y, width, height)
  }

  return doc.save()
}

export function clampCrop(crop: CropRect, page: PageSize): CropRect {
  const x = Math.max(0, Math.min(crop.x, page.width - 1))
  const y = Math.max(0, Math.min(crop.y, page.height - 1))
  const width = Math.max(1, Math.min(crop.width, page.width - x))
  const height = Math.max(1, Math.min(crop.height, page.height - y))
  return { x, y, width, height }
}

export function cropFromMargins(page: PageSize, margins: { top: number; right: number; bottom: number; left: number }): CropRect {
  const left = Math.max(0, margins.left)
  const right = Math.max(0, margins.right)
  const top = Math.max(0, margins.top)
  const bottom = Math.max(0, margins.bottom)
  const width = Math.max(1, page.width - left - right)
  const height = Math.max(1, page.height - top - bottom)
  return clampCrop({ x: left, y: top, width, height }, page)
}

export function marginsFromCrop(page: PageSize, crop: CropRect) {
  return {
    top: Math.max(0, crop.y),
    left: Math.max(0, crop.x),
    right: Math.max(0, page.width - (crop.x + crop.width)),
    bottom: Math.max(0, page.height - (crop.y + crop.height)),
  }
}

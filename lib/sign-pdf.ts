import { PDFDocument } from "pdf-lib"

export type SignaturePlacement = {
  id: string
  pageIndex: number
  /** left edge as ratio of visual page width (0..1) */
  x: number
  /** top edge as ratio of visual page height (0..1) */
  y: number
  /** width as ratio of visual page width */
  width: number
  /** height as ratio of visual page height */
  height: number
}

export type PageSize = { width: number; height: number }

/** Convert a visual (top-left origin, rotation-aware) box to pdf-lib coordinates
 *  (bottom-left origin, unrotated media box space). pdfjs viewport already
 *  bakes rotation into width/height, so we map from that visual space. */
function toPdfRect(
  placement: SignaturePlacement,
  visual: PageSize,
  page: { getSize: () => PageSize; getRotation: () => { angle: number } },
) {
  const rot = ((page.getRotation().angle % 360) + 360) % 360
  const media = page.getSize()
  // visual box in points
  const vw = placement.width * visual.width
  const vh = placement.height * visual.height
  const vx = placement.x * visual.width
  const vy = placement.y * visual.height

  // Map visual top-left (vx,vy) with size (vw,vh) to media-box bottom-left coords.
  // Visual space is the page as the user sees it (rotation applied).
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

export async function applySignatureToPdf(
  pdfBytes: Uint8Array,
  signaturePng: Uint8Array,
  placements: SignaturePlacement[],
  visualSizes: Record<number, PageSize>,
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBytes)
  const png = await doc.embedPng(signaturePng)
  const pages = doc.getPages()

  for (const placement of placements) {
    const page = pages[placement.pageIndex]
    if (!page) continue
    const visual = visualSizes[placement.pageIndex]
    if (!visual) continue
    const rect = toPdfRect(placement, visual, page)
    page.drawImage(png, {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
    })
  }

  return doc.save()
}

export function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1] ?? ""
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

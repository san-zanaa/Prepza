export type NumberPosition = "topLeft" | "topCenter" | "topRight" | "bottomLeft" | "bottomCenter" | "bottomRight"
export type NumberSettings = { position: NumberPosition; size: string; start: string; color: string; pages: "all" | "selected"; pageInput: string; skipFirst: boolean }

export function pagesToNumber(settings: NumberSettings, count: number): number[] | null {
  const size = Number(settings.size), start = Number(settings.start)
  if (!/^\d+$/.test(settings.size) || !/^\d+$/.test(settings.start) || !Number.isSafeInteger(start) || start < 0 || start > 999999 || size < 6 || size > 100 || !/^#[\da-f]{6}$/i.test(settings.color)) return null
  const selected = new Set<number>()
  if (settings.pages === "all") for (let i = 0; i < count; i++) selected.add(i)
  else for (const part of settings.pageInput.split(",")) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part)
    if (!match) return null
    const first = Number(match[1]), last = Number(match[2] ?? match[1])
    if (!Number.isSafeInteger(first) || !Number.isSafeInteger(last) || first < 1 || last < first || last > count) return null
    for (let i = first; i <= last; i++) selected.add(i - 1)
  }
  if (settings.skipFirst) selected.delete(0)
  const indices = [...selected].sort((a, b) => a - b)
  return indices.length ? indices : null
}

/** Add selectable text in visual page coordinates, accounting for page rotation and crop box. */
export async function addPageNumbers(file: File, settings: NumberSettings): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, degrees, rgb } = await import("pdf-lib")
  const pdf = await PDFDocument.load(await file.arrayBuffer())
  const indices = pagesToNumber(settings, pdf.getPageCount())
  if (!indices) throw new Error("Invalid settings")
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const size = Number(settings.size), start = Number(settings.start)
  const color = rgb(parseInt(settings.color.slice(1, 3), 16) / 255, parseInt(settings.color.slice(3, 5), 16) / 255, parseInt(settings.color.slice(5, 7), 16) / 255)
  for (const [ordinal, index] of indices.entries()) {
    const page = pdf.getPage(index), box = page.getCropBox()
    const rotation = ((page.getRotation().angle % 360) + 360) % 360
    if (rotation % 90) throw new Error("Unsupported page rotation")
    const vw = rotation % 180 ? box.height : box.width, vh = rotation % 180 ? box.width : box.height
    const text = String(start + ordinal), width = font.widthOfTextAtSize(text, size), height = font.heightAtSize(size)
    const margin = Math.min(36, vw * 0.05, vh * 0.05)
    const x = settings.position.endsWith("Left") ? margin + width / 2 : settings.position.endsWith("Right") ? vw - margin - width / 2 : vw / 2
    const y = settings.position.startsWith("top") ? vh - margin - height / 2 : margin + height / 2
    let cx: number, cy: number
    if (rotation === 90) { cx = box.x + box.width - y; cy = box.y + x }
    else if (rotation === 180) { cx = box.x + box.width - x; cy = box.y + box.height - y }
    else if (rotation === 270) { cx = box.x + y; cy = box.y + box.height - x }
    else { cx = box.x + x; cy = box.y + y }
    const angle = rotation * Math.PI / 180
    page.drawText(text, { x: cx - width / 2 * Math.cos(angle) + height / 2 * Math.sin(angle), y: cy - width / 2 * Math.sin(angle) - height / 2 * Math.cos(angle), size, color, font, rotate: degrees(rotation) })
  }
  return pdf.save()
}

export type WatermarkPosition = "center" | "top" | "bottom" | "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
export type WatermarkSettings = { type: "text" | "image"; text: string; font: "sans" | "serif" | "mono"; fontSize: number; color: string; opacity: number; rotation: number; imageSize: number; position: WatermarkPosition; pages: "all" | "odd" | "even" | "selected"; pageInput: string; layer: "above" | "below" }

export function selectedPages(settings: WatermarkSettings, count: number): number[] | null {
  if (settings.pages !== "selected") {
    const indices = Array.from({ length: count }, (_, index) => index).filter(index => settings.pages === "all" || (settings.pages === "odd" ? index % 2 === 0 : index % 2 === 1))
    return indices.length ? indices : null
  }
  const result = new Set<number>()
  for (const part of settings.pageInput.split(",")) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part)
    if (!match) return null
    const start = Number(match[1]), end = Number(match[2] ?? match[1])
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || end < start || end > count) return null
    for (let page = start; page <= end; page++) result.add(page - 1)
  }
  return result.size ? [...result].sort((a, b) => a - b) : null
}

export async function applyWatermark(file: File, settings: WatermarkSettings, image: File | null): Promise<Uint8Array> {
  const { PDFDocument, PDFArray, StandardFonts, degrees, rgb } = await import("pdf-lib")
  const pdf = await PDFDocument.load(await file.arrayBuffer())
  const indices = selectedPages(settings, pdf.getPageCount())
  if (!indices || settings.opacity < 0 || settings.opacity > 100 || settings.fontSize < 8 || settings.fontSize > 200 || settings.imageSize < 5 || settings.imageSize > 100 || !/^#[\da-f]{6}$/i.test(settings.color)) throw new Error("Invalid settings")
  const font = settings.type === "text" ? await pdf.embedFont(settings.font === "serif" ? StandardFonts.TimesRoman : settings.font === "mono" ? StandardFonts.Courier : StandardFonts.Helvetica) : null
  if (settings.type === "text" && !settings.text.trim()) throw new Error("Empty text")
  let picture = null
  if (settings.type === "image") {
    if (!image) throw new Error("Missing image")
    const bytes = await image.arrayBuffer()
    picture = image.type === "image/png" || image.name.toLowerCase().endsWith(".png") ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes)
  }
  const color = rgb(parseInt(settings.color.slice(1, 3), 16) / 255, parseInt(settings.color.slice(3, 5), 16) / 255, parseInt(settings.color.slice(5, 7), 16) / 255)
  for (const index of indices) {
    const page = pdf.getPage(index)
    const crop = page.getCropBox()
    const rotation = ((page.getRotation().angle % 360) + 360) % 360
    if (rotation % 90 !== 0) throw new Error("Unsupported page rotation")
    const visualWidth = rotation % 180 ? crop.height : crop.width
    const visualHeight = rotation % 180 ? crop.width : crop.height
    const width = picture ? visualWidth * settings.imageSize / 100 : font!.widthOfTextAtSize(settings.text, settings.fontSize)
    const height = picture ? width * picture.height / picture.width : font!.heightAtSize(settings.fontSize)
    const angle = settings.rotation * Math.PI / 180
    const boxWidth = Math.abs(width * Math.cos(angle)) + Math.abs(height * Math.sin(angle))
    const boxHeight = Math.abs(width * Math.sin(angle)) + Math.abs(height * Math.cos(angle))
    const margin = Math.min(36, visualWidth * 0.05, visualHeight * 0.05)
    const x = settings.position.endsWith("Left") ? margin + boxWidth / 2 : settings.position.endsWith("Right") ? visualWidth - margin - boxWidth / 2 : visualWidth / 2
    const y = settings.position.startsWith("top") ? visualHeight - margin - boxHeight / 2 : settings.position.startsWith("bottom") ? margin + boxHeight / 2 : visualHeight / 2
    let cx: number, cy: number
    if (rotation === 90) { cx = crop.x + crop.width - y; cy = crop.y + x }
    else if (rotation === 180) { cx = crop.x + crop.width - x; cy = crop.y + crop.height - y }
    else if (rotation === 270) { cx = crop.x + y; cy = crop.y + crop.height - x }
    else { cx = crop.x + x; cy = crop.y + y }
    const drawAngle = (settings.rotation + rotation) * Math.PI / 180
    const px = cx - width / 2 * Math.cos(drawAngle) + height / 2 * Math.sin(drawAngle)
    const py = cy - width / 2 * Math.sin(drawAngle) - height / 2 * Math.cos(drawAngle)
    if (picture) page.drawImage(picture, { x: px, y: py, width, height, rotate: degrees(settings.rotation + rotation), opacity: settings.opacity / 100 })
    else page.drawText(settings.text, { x: px, y: py, font: font!, size: settings.fontSize, color, rotate: degrees(settings.rotation + rotation), opacity: settings.opacity / 100 })
    if (settings.layer === "below") {
      const contents = page.node.Contents()
      if (!(contents instanceof PDFArray) || contents.size() < 1) throw new Error("Unable to reorder content")
      const last = contents.get(contents.size() - 1)
      contents.remove(contents.size() - 1); contents.insert(0, last)
    }
  }
  return pdf.save()
}

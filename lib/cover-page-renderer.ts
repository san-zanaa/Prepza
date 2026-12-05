import type { CoverContent, CoverTemplate } from "@/lib/cover-page"
import { createCanvas, fitWithin, get2dContext } from "@/lib/image-processing"

export const a4 = { widthMm: 210, heightMm: 297 }
const unitsPerMm = 4
const pageWidth = a4.widthMm * unitsPerMm
const pageHeight = a4.heightMm * unitsPerMm
const margin = 72
const contentWidth = pageWidth - 2 * margin
const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" })

function getFonts() {
  const style = getComputedStyle(document.documentElement)
  return {
    english: style.getPropertyValue("--font-sans").trim() || "Arial",
    bengali:
      style.getPropertyValue("--font-bengali").trim() || '"Noto Sans Bengali"',
  }
}

export function loadCoverFonts(content: CoverContent) {
  const { english, bengali } = getFonts()
  const characters = JSON.stringify(content)
  return Promise.all(
    [400, 700].flatMap((weight) =>
      [english, bengali].map((family) =>
        document.fonts.load(`${weight} 24px ${family}`, characters)
      )
    )
  )
}

function wrap(context: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(/\s+/u)) {
    const next = line ? `${line} ${word}` : word
    if (context.measureText(next).width <= width) {
      line = next
      continue
    }
    if (line) lines.push(line)
    line = ""
    if (context.measureText(word).width <= width) {
      line = word
      continue
    }
    for (const { segment } of graphemes.segment(word)) {
      if (line && context.measureText(line + segment).width > width) {
        lines.push(line)
        line = ""
      }
      line += segment
    }
  }
  if (line) lines.push(line)
  return lines
}

type Column = { x: number; width: number; align: "left" | "center" }
const full: Column = { x: margin, width: contentWidth, align: "left" }
const centered: Column = { ...full, align: "center" }

export function renderCover(
  canvas: HTMLCanvasElement,
  content: CoverContent,
  template: CoverTemplate,
  logo: HTMLCanvasElement | null,
  dpi: number
) {
  const scale = dpi / (25.4 * unitsPerMm)
  canvas.width = Math.round(pageWidth * scale)
  canvas.height = Math.round(pageHeight * scale)
  const context = get2dContext(canvas)
  context.setTransform(
    canvas.width / pageWidth,
    0,
    0,
    canvas.height / pageHeight,
    0,
    0
  )
  context.textBaseline = "alphabetic"
  context.direction = "ltr"
  const { english, bengali } = getFonts()
  const family =
    template === "classic" || template === "formal"
      ? `"Times New Roman", ${bengali}, serif`
      : `${english}, ${bengali}, sans-serif`

  function draw(density: number) {
    context.fillStyle = "#fff"
    context.fillRect(0, 0, pageWidth, pageHeight)
    let y = margin

    function gap(height: number) {
      y += height * density
    }

    function text(
      value: string,
      size: number,
      column: Column,
      bold = false,
      paint = true
    ) {
      if (!value) return
      const fontSize = size * density
      context.font = `${bold ? 700 : 400} ${fontSize}px ${family}`
      context.fillStyle = "#161616"
      context.textAlign = column.align
      const x =
        column.align === "center" ? column.x + column.width / 2 : column.x
      for (const line of wrap(context, value, column.width)) {
        if (paint) context.fillText(line, x, y + fontSize * 1.06)
        y += fontSize * 1.5
      }
    }

    function rule(x = margin, width = contentWidth, weight = 1) {
      context.fillStyle = "#444"
      context.fillRect(x, y, width, weight)
      y += weight
    }

    function institution(column: Column, size: number) {
      if (logo) {
        const bounds = 108 * density
        const { width, height } = fitWithin(logo, {
          width: bounds,
          height: bounds,
        })
        const x =
          column.align === "center"
            ? column.x + (column.width - width) / 2
            : column.x
        context.drawImage(logo, x, y, width, height)
        y += height
        gap(18)
      }
      text(content.institution, size, column, true)
      text(content.department, 23, column)
    }

    function course(column: Column) {
      for (const row of content.course) text(row, 20, column)
    }

    function contact(person: CoverContent["student"], column: Column) {
      text(person.label, 19, column, true)
      text(person.name, 24, column, true)
      for (const detail of person.details) text(detail, 20, column)
    }

    function contacts() {
      const gutter = 38
      const width = (contentWidth - gutter) / 2
      const top = y
      contact(content.teacher, { ...full, width })
      const bottom = y
      y = top
      contact(content.student, { ...full, x: margin + width + gutter, width })
      y = Math.max(y, bottom)
    }

    function topicPanel() {
      if (!content.number && !content.topic) return
      const top = y
      const column = { ...full, x: full.x + 20, width: full.width - 40 }

      function panelText(paint: boolean) {
        gap(14)
        text(content.number, 22, column, true, paint)
        text(content.topic, 35, column, true, paint)
        gap(14)
      }

      panelText(false)
      context.fillStyle = "#eee"
      context.fillRect(margin, top, contentWidth, y - top)
      y = top
      panelText(true)
      gap(28)
    }

    switch (template) {
      case "classic":
        institution(centered, 41)
        gap(56)
        rule(pageWidth / 2 - 36, 72, 2)
        gap(24)
        text(content.kind, 38, centered, true)
        text(content.number, 20, centered)
        text(content.topic, 31, centered, true)
        gap(19)
        course(centered)
        gap(54)
        contacts()
        break
      case "modern":
        institution(full, 32)
        gap(27)
        rule()
        gap(25)
        text(content.kind, 23, full, true)
        text(content.topic, 42, full, true)
        text(content.number, 20, full)
        gap(14)
        course(full)
        gap(44)
        rule()
        gap(19)
        contact(content.teacher, full)
        gap(21)
        contact(content.student, full)
        break
      case "formal":
        rule(margin, contentWidth, 3)
        gap(5)
        rule()
        gap(22)
        institution(centered, 46)
        gap(24)
        rule()
        gap(25)
        text(content.kind, 32, full, true)
        course(full)
        gap(15)
        text(content.number, 20, full)
        text(content.topic, 31, full, true)
        gap(36)
        contacts()
        break
      case "lab":
        text(content.kind, 24, full, true)
        gap(10)
        rule(margin, contentWidth, 3)
        gap(24)
        institution(full, 33)
        gap(32)
        topicPanel()
        course(full)
        gap(38)
        rule()
        gap(18)
        contacts()
        break
    }

    if (content.submission.length) {
      const footer =
        template === "classic" || template === "formal" ? centered : full
      gap(23)
      y = Math.max(y, pageHeight - margin - 85)
      rule()
      gap(12)
      for (const row of content.submission) text(row, 19, footer)
    }
    return y <= pageHeight - margin
  }

  for (const density of [1, 0.92, 0.84, 0.76]) {
    if (draw(density)) return true
  }
  context.clearRect(0, 0, pageWidth, pageHeight)
  return false
}

export async function readCoverLogo(file: File) {
  if (file.size > 5 * 1024 * 1024)
    return { error: "cover.error.logoSize" } as const
  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every(
    (byte, index) => header[index] === byte
  )
  const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255
  if (!png && !jpeg) return { error: "cover.error.logoType" } as const

  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    if (
      !image.naturalWidth ||
      !image.naturalHeight ||
      image.naturalWidth * image.naturalHeight > 16_000_000
    ) {
      return { error: "cover.error.logoSize" } as const
    }
    const { width, height } = fitWithin(
      { width: image.naturalWidth, height: image.naturalHeight },
      {
        width: Math.min(image.naturalWidth, 700),
        height: Math.min(image.naturalHeight, 700),
      }
    )
    const logo = createCanvas(width, height)
    get2dContext(logo).drawImage(image, 0, 0, width, height)
    return { logo } as const
  } catch {
    return { error: "cover.error.logoRead" } as const
  } finally {
    URL.revokeObjectURL(url)
  }
}

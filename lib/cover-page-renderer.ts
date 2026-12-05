import type { CoverContent, CoverTemplate } from "@/lib/cover-page"
import { assignmentLayouts } from "@/lib/cover-page-assignment-layouts"
import { labLayouts } from "@/lib/cover-page-lab-layouts"
import {
  margin,
  pageHeight,
  pageWidth,
  type CoverDrawing,
} from "@/lib/cover-page-layouts"
import { createCanvas, fitWithin, get2dContext } from "@/lib/image-processing"

const coverLayouts = { ...assignmentLayouts, ...labLayouts }

const unitsPerMm = 4
export const a4 = {
  widthMm: pageWidth / unitsPerMm,
  heightMm: pageHeight / unitsPerMm,
}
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
  const serif = `"Times New Roman", ${bengali}, serif`
  const sans = `${english}, ${bengali}, sans-serif`

  function planPage(density: number) {
    const operations: (() => void)[] = []
    let y = margin

    const drawing: CoverDrawing = {
      gap(height) {
        y += height * density
      },
      atLeast(position) {
        y = Math.max(y, position)
      },
      text(value, column, style) {
        if (!value) return
        const fontSize = style.size * density
        const font = `${style.bold ? 700 : 400} ${fontSize}px ${style.serif ? serif : sans}`
        context.font = font
        const lines = wrap(context, value, column.width)
        const baseline = y + fontSize * 1.06
        const lineHeight = fontSize * 1.5
        const offset =
          column.align === "center"
            ? column.width / 2
            : column.align === "right"
              ? column.width
              : 0
        operations.push(() => {
          context.font = font
          context.fillStyle = style.color ?? "#20242a"
          context.textAlign = column.align
          lines.forEach((line, index) =>
            context.fillText(
              line,
              column.x + offset,
              baseline + index * lineHeight,
              column.width
            )
          )
        })
        y += lines.length * lineHeight
      },
      logo(column, size) {
        if (!logo) return
        const bounds = size * density
        const { width, height } = fitWithin(logo, {
          width: Math.min(bounds, column.width),
          height: bounds,
        })
        const available = column.width - width
        const offset =
          column.align === "center"
            ? available / 2
            : column.align === "right"
              ? available
              : 0
        const top = y
        operations.push(() =>
          context.drawImage(logo, column.x + offset, top, width, height)
        )
        y += height + 15 * density
      },
      rule(column, color, thickness = 1) {
        drawing.rect(column.x, y, column.width, thickness, color)
        y += thickness
      },
      rect(x, top, width, height, color) {
        operations.push(() => {
          context.fillStyle = color
          context.fillRect(x, top, width, height)
        })
      },
      outline(x, top, width, height, color) {
        operations.push(() => {
          context.strokeStyle = color
          context.lineWidth = 1
          context.strokeRect(x, top, width, height)
        })
      },
      polygon(points, color) {
        operations.push(() => {
          context.fillStyle = color
          context.beginPath()
          const [[x, top], ...remaining] = points
          context.moveTo(x, top)
          for (const [pointX, pointY] of remaining)
            context.lineTo(pointX, pointY)
          context.closePath()
          context.fill()
        })
      },
      columns(column, ratio, gutter, left, right) {
        const width = (column.width - gutter) * ratio
        const top = y
        left({ ...column, width })
        const bottom = y
        y = top
        right({
          ...column,
          x: column.x + width + gutter,
          width: column.width - width - gutter,
        })
        y = Math.max(y, bottom)
      },
      panel(column, { fill, border, padding = 16 }, draw) {
        const top = y
        const index = operations.length
        const inset = padding * density
        y += inset
        draw({
          ...column,
          x: column.x + inset,
          width: column.width - 2 * inset,
        })
        y += inset
        const height = y - top
        operations.splice(index, 0, () => {
          if (fill) {
            context.fillStyle = fill
            context.fillRect(column.x, top, column.width, height)
          }
          if (border) {
            context.strokeStyle = border
            context.lineWidth = 1
            context.strokeRect(column.x, top, column.width, height)
          }
        })
      },
    }

    coverLayouts[template](drawing, content, Boolean(logo))
    return y <= pageHeight - margin ? operations : null
  }

  for (const density of [1, 0.92, 0.84, 0.76, 0.7]) {
    const operations = planPage(density)
    if (!operations) continue
    context.fillStyle = "#fff"
    context.fillRect(0, 0, pageWidth, pageHeight)
    for (const paint of operations) paint()
    return true
  }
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

import type { CoverContent, CoverTemplate } from "@/lib/cover-page"

export type Column = {
  x: number
  width: number
  align: "left" | "center" | "right"
}
export type TextStyle = {
  size: number
  bold?: boolean
  color?: string
  serif?: boolean
}

type DrawColumn = (column: Column) => void
type PanelStyle = { fill?: string; border?: string; padding?: number }

export type CoverDrawing = {
  gap: (height: number) => void
  atLeast: (position: number) => void
  text: (value: string, column: Column, style: TextStyle) => void
  logo: (column: Column, size: number) => void
  rule: (column: Column, color: string, thickness?: number) => void
  rect: (
    x: number,
    y: number,
    width: number,
    height: number,
    color: string
  ) => void
  outline: (
    x: number,
    y: number,
    width: number,
    height: number,
    color: string
  ) => void
  polygon: (points: [number, number][], color: string) => void
  columns: (
    column: Column,
    ratio: number,
    gutter: number,
    left: DrawColumn,
    right: DrawColumn
  ) => void
  panel: (column: Column, style: PanelStyle, draw: DrawColumn) => void
}

export const pageWidth = 840
export const pageHeight = 1188
export const margin = 72
const full: Column = { x: margin, width: pageWidth - 2 * margin, align: "left" }
const centered: Column = { ...full, align: "center" }
const right: Column = { ...full, align: "right" }
const centeredRule: Column = { ...centered, x: pageWidth / 2 - 48, width: 96 }
const ink = "#23272e"
const gray = "#5b626c"
const lightGray = "#c8ccd1"
const serif = { serif: true }
const body = { size: 20 }
const label = { size: 19, bold: true }

function rows(
  draw: CoverDrawing,
  values: string[],
  column: Column,
  style = body
) {
  for (const value of values) draw.text(value, column, style)
}

function institution(
  draw: CoverDrawing,
  content: CoverContent,
  column: Column,
  style: TextStyle,
  logoSize: number
) {
  draw.logo(column, logoSize)
  institutionText(draw, content, column, style)
}

function institutionText(
  draw: CoverDrawing,
  content: CoverContent,
  column: Column,
  style: TextStyle
) {
  draw.text(content.institution, column, { ...style, bold: true })
  draw.text(content.department, column, {
    size: 21,
    serif: style.serif,
    color: gray,
  })
}

function personDetails(
  draw: CoverDrawing,
  person: CoverContent["student"],
  column: Column,
  useSerif = false
) {
  draw.text(person.name, column, { size: 24, bold: true, serif: useSerif })
  rows(draw, person.details, column, { size: 19 })
}

function person(
  draw: CoverDrawing,
  data: CoverContent["student"],
  column: Column,
  color = ink
) {
  draw.text(data.label, column, { ...label, color })
  draw.gap(4)
  personDetails(draw, data, column)
}

function people(
  draw: CoverDrawing,
  content: CoverContent,
  column = full,
  color = ink
) {
  draw.columns(
    column,
    0.5,
    34,
    (left) => person(draw, content.teacher, left, color),
    (right) => person(draw, content.student, right, color)
  )
}

function footer(
  draw: CoverDrawing,
  content: CoverContent,
  column: Column,
  color: string
) {
  if (!content.submission.length) return
  draw.gap(22)
  draw.atLeast(pageHeight - margin - 90)
  draw.rule(column, color)
  draw.gap(11)
  rows(draw, content.submission, column, { size: 19 })
}

export const coverLayouts: Record<
  CoverTemplate,
  (draw: CoverDrawing, content: CoverContent, hasLogo: boolean) => void
> = {
  classic(draw, content) {
    institution(draw, content, centered, { ...serif, size: 41 }, 100)
    draw.gap(55)
    draw.rule(centeredRule, gray, 1.5)
    draw.gap(23)
    draw.text(content.kind, centered, { ...serif, size: 39, bold: true })
    draw.text(content.number, centered, { ...serif, size: 21 })
    draw.text(content.topic, centered, { ...serif, size: 33, bold: true })
    draw.gap(20)
    rows(draw, content.course, centered)
    draw.gap(55)
    people(draw, content)
    footer(draw, content, centered, gray)
  },

  modern(draw, content, hasLogo) {
    const headerStyle = { size: 30 }
    if (hasLogo) {
      draw.columns(
        full,
        0.13,
        16,
        (left) => draw.logo(left, 72),
        (right) => institutionText(draw, content, right, headerStyle)
      )
    } else {
      institutionText(draw, content, full, headerStyle)
    }
    draw.gap(26)
    draw.rule(full, lightGray)
    draw.gap(55)
    draw.text(content.kind, full, { ...label, color: gray })
    draw.text(content.topic, full, { size: 46, bold: true })
    draw.text(content.number, full, { size: 21, color: gray })
    draw.gap(18)
    rows(draw, content.course, full)
    draw.gap(36)
    draw.rule(full, lightGray)
    draw.gap(18)
    person(draw, content.teacher, full)
    draw.gap(17)
    person(draw, content.student, full)
    footer(draw, content, full, lightGray)
  },

  gold(draw, content) {
    const navy = "#1b304d"
    const gold = "#957342"
    const goldText = "#735322"
    const frame = 60
    draw.outline(
      frame,
      frame,
      pageWidth - 2 * frame,
      pageHeight - 2 * frame,
      gold
    )
    draw.outline(
      frame + 6,
      frame + 6,
      pageWidth - 2 * (frame + 6),
      pageHeight - 2 * (frame + 6),
      "#d3c29d"
    )
    const interior = { ...centered, x: 96, width: pageWidth - 192 }
    const center = pageWidth / 2
    draw.polygon(
      [
        [center, 92],
        [center + 8, 100],
        [center, 108],
        [center - 8, 100],
      ],
      gold
    )
    draw.atLeast(126)
    institution(
      draw,
      content,
      interior,
      { ...serif, size: 38, color: navy },
      78
    )
    draw.gap(32)
    draw.rule(centeredRule, gold, 1.5)
    draw.gap(16)
    draw.text(content.kind, interior, {
      ...serif,
      size: 39,
      color: navy,
      bold: true,
    })
    draw.text(content.topic, interior, { ...serif, size: 32, color: navy })
    draw.text(content.number, interior, { ...label, color: goldText })
    draw.gap(15)
    rows(draw, content.course, interior)
    draw.gap(34)
    const pair = { ...interior, align: "center" as const }
    people(draw, content, pair, goldText)
    footer(draw, content, interior, gold)
  },

  geometric(draw, content) {
    const teal = "#166268"
    const navy = "#21364c"
    draw.polygon(
      [
        [72, 72],
        [224, 72],
        [170, 118],
        [72, 118],
      ],
      navy
    )
    draw.polygon(
      [
        [228, 72],
        [283, 72],
        [229, 118],
        [174, 118],
      ],
      "#7cb5b0"
    )
    draw.rect(72, 126, 65, 3, teal)
    draw.atLeast(143)
    institution(draw, content, right, { size: 33, color: navy }, 80)
    draw.gap(28)
    draw.panel(full, { fill: "#edf5f5", padding: 22 }, (column) => {
      draw.text(content.kind, column, { ...label, color: teal })
      draw.text(content.number, column, { size: 22, color: teal, bold: true })
      draw.text(content.topic, column, { size: 37, color: navy, bold: true })
    })
    draw.gap(27)
    draw.columns(
      full,
      0.44,
      34,
      (left) => rows(draw, content.course, left),
      (right) => {
        person(draw, content.student, right, teal)
        draw.gap(22)
        draw.rule(right, "#bed7d6")
        draw.gap(15)
        person(draw, content.teacher, right, teal)
      }
    )
    footer(draw, content, right, teal)
  },

  burgundy(draw, content) {
    const burgundy = "#672638"
    const rose = "#d1b4ba"
    draw.rect(margin, margin, 5, pageHeight - 2 * margin, burgundy)
    const inset = { ...full, x: full.x + 30, width: full.width - 30 }
    institution(
      draw,
      content,
      { ...inset, align: "right" },
      { ...serif, size: 31, color: burgundy },
      80
    )
    draw.gap(34)
    draw.text(content.kind, inset, { ...label, color: burgundy })
    draw.text(content.topic, inset, {
      ...serif,
      size: 46,
      bold: true,
      color: burgundy,
    })
    draw.text(content.number, inset, { size: 20, color: burgundy })
    draw.gap(16)
    rows(draw, content.course, inset)
    draw.gap(29)
    for (const data of [content.teacher, content.student]) {
      draw.rule(inset, rose)
      draw.gap(12)
      draw.columns(
        inset,
        0.28,
        26,
        (left) => draw.text(data.label, left, { ...label, color: burgundy }),
        (right) => personDetails(draw, data, right, true)
      )
      draw.gap(12)
    }
    footer(draw, content, inset, rose)
  },

  engineering(draw, content, hasLogo) {
    const blue = "#194a80"
    const pale = "#edf4fb"
    const border = "#b3c9e0"
    draw.rule(full, blue, 6)
    draw.gap(19)
    if (hasLogo) {
      draw.columns(
        full,
        0.15,
        18,
        (left) => draw.logo(left, 84),
        (right) =>
          institutionText(draw, content, right, { size: 31, color: blue })
      )
    } else {
      institutionText(draw, content, full, { size: 31, color: blue })
    }
    draw.gap(31)
    draw.text(content.kind, full, { ...label, color: blue })
    draw.text(content.topic, full, { size: 36, bold: true })
    draw.gap(13)
    if (content.number || content.course.length) {
      draw.panel(full, { fill: pale, border, padding: 16 }, (column) => {
        draw.text(content.number, column, { size: 22, bold: true, color: blue })
        rows(draw, content.course, column)
      })
      draw.gap(26)
    }
    draw.columns(
      full,
      0.5,
      18,
      (left) =>
        draw.panel(left, { border, padding: 16 }, (column) =>
          person(draw, content.student, column, blue)
        ),
      (right) =>
        draw.panel(right, { border, padding: 16 }, (column) =>
          person(draw, content.teacher, column, blue)
        )
    )
    if (!content.submission.length) return
    draw.gap(22)
    draw.atLeast(pageHeight - margin - 96)
    draw.panel(full, { fill: pale, padding: 10 }, (column) =>
      rows(draw, content.submission, column, { size: 19 })
    )
  },

  editorial(draw, content) {
    const warmInk = "#544232"
    const sand = "#f5efe7"
    const clay = "#a57858"
    draw.panel(full, { fill: sand, padding: 24 }, (column) => {
      draw.text(content.kind, column, { ...label, color: warmInk })
      draw.gap(14)
      draw.text(content.topic, column, {
        ...serif,
        size: 52,
        bold: true,
        color: warmInk,
      })
      draw.text(content.number, column, { size: 20, color: warmInk })
    })
    draw.gap(27)
    draw.columns(
      full,
      0.57,
      26,
      (left) =>
        institution(
          draw,
          content,
          left,
          { ...serif, size: 31, color: warmInk },
          72
        ),
      (column) => rows(draw, content.course, { ...column, align: "right" })
    )
    draw.gap(30)
    draw.rule(full, clay, 1.5)
    draw.gap(17)
    people(draw, content, full, warmInk)
    footer(draw, content, full, clay)
  },

  lab(draw, content) {
    const slate = "#24413e"
    const border = "#a9c1bb"
    draw.rule(full, slate, 3)
    draw.gap(13)
    draw.text(content.kind, full, { size: 22, bold: true, color: slate })
    draw.gap(16)
    institution(draw, content, full, { size: 33 }, 82)
    draw.gap(24)
    if (content.number) {
      draw.panel(full, { fill: "#eaf0ee", border, padding: 12 }, (column) => {
        draw.text(content.number, column, {
          size: 24,
          bold: true,
          color: slate,
        })
      })
      draw.gap(11)
    }
    draw.text(content.topic, full, { size: 38, bold: true, color: slate })
    draw.gap(13)
    rows(draw, content.course, full)
    draw.gap(28)
    draw.columns(
      full,
      0.5,
      20,
      (left) => {
        draw.rule(left, border, 2)
        draw.gap(11)
        person(draw, content.student, left, slate)
      },
      (right) => {
        draw.rule(right, border, 2)
        draw.gap(11)
        person(draw, content.teacher, right, slate)
      }
    )
    footer(draw, content, full, border)
  },
}

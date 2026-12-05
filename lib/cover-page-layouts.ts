import type { CoverContent } from "@/lib/cover-page"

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

export type CoverLayout = (
  draw: CoverDrawing,
  content: CoverContent,
  hasLogo: boolean
) => void

export const pageWidth = 840
export const pageHeight = 1188
export const margin = 72
export const full: Column = {
  x: margin,
  width: pageWidth - 2 * margin,
  align: "left",
}
export const centered: Column = { ...full, align: "center" }
export const right: Column = { ...full, align: "right" }
export const centeredRule: Column = {
  ...centered,
  x: pageWidth / 2 - 48,
  width: 96,
}
const ink = "#23272e"
export const gray = "#5b626c"
export const lightGray = "#c8ccd1"
export const serif = { serif: true }
const body = { size: 20 }
export const label = { size: 19, bold: true }

export function rows(
  draw: CoverDrawing,
  values: string[],
  column: Column,
  style: TextStyle = body
) {
  for (const value of values) draw.text(value, column, style)
}

export function institution(
  draw: CoverDrawing,
  content: CoverContent,
  column: Column,
  style: TextStyle,
  logoSize: number
) {
  draw.logo(column, logoSize)
  institutionText(draw, content, column, style)
}

export function institutionText(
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

export function personDetails(
  draw: CoverDrawing,
  person: CoverContent["student"],
  column: Column,
  useSerif = false
) {
  draw.text(person.name, column, { size: 24, bold: true, serif: useSerif })
  rows(draw, person.details, column, { size: 19 })
}

export function person(
  draw: CoverDrawing,
  data: CoverContent["student"],
  column: Column,
  color = ink
) {
  draw.text(data.label, column, { ...label, color })
  draw.gap(4)
  personDetails(draw, data, column)
}

export function people(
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

export function footer(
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

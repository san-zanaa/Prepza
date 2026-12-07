import { decimalString, exactInteger, parseDecimalField } from "./calc-rational"
import { exactBinary, type Exact } from "./scientific-exact"

export type GradeRow = { name: string; credits: string; grade: string }
export type GradeResult = { value: string; precise: string; credits: string; points: string; counted: number; ignored: number; errors: Record<number, string> }
export function gradeCalculation(rows: GradeRow[], maxCredits: number, scale: number, simple: boolean): GradeResult | null {
  let credits: Exact = exactInteger(0)
  let points: Exact = exactInteger(0)
  let counted = 0
  let ignored = 0
  const errors: Record<number, string> = {}
  for (const [index, row] of rows.entries()) {
    const grade = parseDecimalField(row.grade)
    const credit = simple ? { status: "ok" as const, value: exactInteger(1) } : parseDecimalField(row.credits)
    if (grade.status === "invalid" || credit.status === "invalid") { errors[index] = "invalid"; continue }
    if (grade.status === "ok" && (grade.value.coefficient.n < BigInt(0) || grade.value.coefficient.n > BigInt(scale) * grade.value.coefficient.d || (row.grade.split(".")[1]?.length ?? 0) > 2)) { errors[index] = "grade"; continue }
    if (credit.status === "ok" && (credit.value.coefficient.n <= BigInt(0) || credit.value.coefficient.n > BigInt(maxCredits) * credit.value.coefficient.d)) { errors[index] = "credits"; continue }
    if (grade.status !== "ok" || credit.status !== "ok") { if (row.grade || row.credits || row.name) ignored++; continue }
    const weighted = exactBinary("*", grade.value, credit.value)
    if (!weighted) { errors[index] = "invalid"; continue }
    const nextCredits = exactBinary("+", credits, credit.value)
    const nextPoints = exactBinary("+", points, weighted)
    if (!nextCredits || !nextPoints) { errors[index] = "invalid"; continue }
    credits = nextCredits
    points = nextPoints
    counted++
  }
  const value = counted ? exactBinary("/", points, credits) : undefined
  if (!value && !Object.keys(errors).length && !ignored) return null
  return { value: value ? decimalString(value, 2, false) : "", precise: value ? decimalString(value, 4, false) : "", credits: decimalString(credits), points: decimalString(points, 4), counted, ignored, errors }
}

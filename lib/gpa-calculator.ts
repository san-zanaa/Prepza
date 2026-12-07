import { gradeCalculation, type GradeRow } from "./grade-calculation"
import { gradeScales, type GradeScale } from "./grade-scales"
export function calculateGpa(rows: GradeRow[], scale: GradeScale, manual: boolean) {
  return gradeCalculation(rows.map(row => ({ ...row, grade: manual ? row.grade : (gradeScales[scale] as Record<string, string>)[row.grade] ?? "" })), 30, 4, false)
}

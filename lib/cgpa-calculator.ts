import { gradeCalculation, type GradeRow } from "./grade-calculation"
export function calculateCgpa(rows: GradeRow[], scale: number, simple: boolean) {
  return gradeCalculation(rows, 100, scale, simple)
}

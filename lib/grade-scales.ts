export const gradeScales = {
  bd: { "A+": "4", A: "3.75", "A-": "3.50", "B+": "3.25", B: "3", "B-": "2.75", "C+": "2.50", C: "2.25", D: "2", F: "0" },
  us: { "A+": "4", A: "4", "A-": "3.7", "B+": "3.3", B: "3", "B-": "2.7", "C+": "2.3", C: "2", "C-": "1.7", "D+": "1.3", D: "1", "D-": "0.7", F: "0" },
  plain: { A: "4", B: "3", C: "2", D: "1", F: "0" },
} as const
export type GradeScale = keyof typeof gradeScales

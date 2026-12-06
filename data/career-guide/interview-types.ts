import { bilingual as b, type Bilingual } from "./catalog.ts"

export type Difficulty = "beginner" | "intermediate" | "advanced"

export interface InterviewQuestion {
  id: string
  level: Difficulty
  category: "technical" | "scenario" | "hr"
  title: Bilingual
  answer: Bilingual
  explanation: Bilingual
  example?: Bilingual
}

export interface InterviewCase {
  topic: Bilingual
  concept: Bilingual
  scenario: Bilingual
  response: Bilingual
  judgment: Bilingual
}

export function caseBank(rows: string): InterviewCase[] {
  return rows
    .trim()
    .split("\n")
    .map((row) => {
      const [topic, concept, scenario, response, judgment] = row
        .split(";")
        .map((cell) => {
          const [en, bn] = cell.split("|")
          return b(en, bn)
        })
      return { topic, concept, scenario, response, judgment }
    })
}

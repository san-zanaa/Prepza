import { englishText as b, type CareerText } from "./catalog.ts"

export type Difficulty = "beginner" | "intermediate" | "advanced"

export interface InterviewQuestion {
  id: string
  level: Difficulty
  category: "technical" | "scenario" | "hr"
  title: CareerText
  answer: CareerText
  explanation: CareerText
  example?: CareerText
}

export interface InterviewCase {
  topic: CareerText
  concept: CareerText
  scenario: CareerText
  response: CareerText
  judgment: CareerText
}

export function caseBank(rows: string): InterviewCase[] {
  return rows
    .trim()
    .split("\n")
    .map((row) => {
      const [topic, concept, scenario, response, judgment] = row
        .split(";")
        .map(b)
      return { topic, concept, scenario, response, judgment }
    })
}

import { englishText as b, type Career } from "./catalog.ts"
import { developmentInterviews } from "./interview-development.ts"
import { digitalInterviews } from "./interview-digital.ts"
import { professionalInterviews } from "./interview-professional.ts"
import type { InterviewCase, InterviewQuestion } from "./interview-types.ts"

const banks: Record<string, InterviewCase[]> = {
  ...developmentInterviews,
  ...digitalInterviews,
  ...professionalInterviews,
}

export function getInterviews(career: Career): InterviewQuestion[] {
  const roleCases = (banks[career.id] ?? []).flatMap(
    (entry, index): InterviewQuestion[] => [
      {
        id: `case-${index}-concept`,
        level: "beginner",
        category: "technical",
        title: b(`Explain ${entry.topic.en}. What problem does it address?`),
        answer: entry.concept,
        explanation: entry.judgment,
        example: entry.scenario,
      },
      {
        id: `case-${index}-scenario`,
        level: "intermediate",
        category: "scenario",
        title: b(`${entry.scenario.en} How would you respond?`),
        answer: entry.response,
        explanation: entry.concept,
      },
      {
        id: `case-${index}-decision`,
        level: "advanced",
        category: "technical",
        title: b(`How would you decide on an approach to ${entry.topic.en} and defend your choice?`),
        answer: entry.judgment,
        explanation: entry.response,
        example: entry.scenario,
      },
    ]
  )
  return [
    ...roleCases,
    {
      id: "hr-motivation",
      level: "beginner",
      category: "hr",
      title: b(`Why are you preparing for ${career.title.en}?`),
      answer: b("Name a specific part of the work that interests you, connect it to real study or practice, and give your next learning goal."),
      explanation: b("This structure links motivation to evidence an interviewer can ask about."),
    },
    {
      id: "hr-feedback",
      level: "intermediate",
      category: "hr",
      title: b(`How would you act on unexpected feedback while working on ${career.artifact.en}?`),
      answer: b("Use a real example. Give the situation, your responsibility, the change you made and what happened. If this is hypothetical, explain how you would test an improvement."),
      explanation: b("Describe an observable action and leave room to discuss what you learned."),
    },
    {
      id: "hr-priority",
      level: "advanced",
      category: "hr",
      title: b(`How would you prioritize two competing requests in ${career.title.en} work?`),
      answer: b("Clarify deadline, impact and dependencies. Agree on a sequence with the people affected and state how you would revisit it with new evidence."),
      explanation: b("An explicit decision rule gives others a way to understand and challenge the priority."),
    },
  ]
}

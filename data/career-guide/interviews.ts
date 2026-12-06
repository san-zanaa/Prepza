import { bilingual as b, type Career } from "./catalog.ts"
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
        title: b(
          `Explain ${entry.topic.en}. What problem does it address?`,
          `${entry.topic.bn} ব্যাখ্যা করুন। এটি কোন সমস্যা সমাধান করে?`
        ),
        answer: entry.concept,
        explanation: entry.judgment,
        example: entry.scenario,
      },
      {
        id: `case-${index}-scenario`,
        level: "intermediate",
        category: "scenario",
        title: b(
          `${entry.scenario.en} How would you respond?`,
          `${entry.scenario.bn} আপনি কী করবেন?`
        ),
        answer: entry.response,
        explanation: entry.concept,
      },
      {
        id: `case-${index}-decision`,
        level: "advanced",
        category: "technical",
        title: b(
          `How would you decide on an approach to ${entry.topic.en} and defend your choice?`,
          `${entry.topic.bn} নিয়ে কীভাবে পদ্ধতি বেছে নেবেন এবং সিদ্ধান্তের যুক্তি দেবেন?`
        ),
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
      title: b(
        `Why are you preparing for ${career.title.en}?`,
        `${career.title.bn} হওয়ার প্রস্তুতি কেন নিচ্ছেন?`
      ),
      answer: b(
        "Name a specific part of the work that interests you, connect it to real study or practice, and give your next learning goal.",
        "কাজের যে অংশে আগ্রহ আছে তা বলুন, বাস্তব পড়াশোনা বা অনুশীলনের সঙ্গে যুক্ত করুন এবং পরের শেখার লক্ষ্য জানান।"
      ),
      explanation: b(
        "This structure links motivation to evidence an interviewer can ask about.",
        "এই কাঠামো আগ্রহকে এমন প্রমাণের সঙ্গে যুক্ত করে যা নিয়ে সাক্ষাৎকারে প্রশ্ন করা যায়।"
      ),
    },
    {
      id: "hr-feedback",
      level: "intermediate",
      category: "hr",
      title: b(
        `How would you act on unexpected feedback while working on ${career.artifact.en}?`,
        `${career.artifact.bn} তৈরির সময় অপ্রত্যাশিত মতামত পেলে কী করবেন?`
      ),
      answer: b(
        "Use a real example. Give the situation, your responsibility, the change you made and what happened. If this is hypothetical, explain how you would test an improvement.",
        "বাস্তব উদাহরণ দিন। পরিস্থিতি, দায়িত্ব, পরিবর্তন ও ফল বলুন। কাল্পনিক হলে উন্নতি কীভাবে পরীক্ষা করবেন বলুন।"
      ),
      explanation: b(
        "Describe an observable action and leave room to discuss what you learned.",
        "দেখা যায় এমন পদক্ষেপ বলুন এবং কী শিখেছেন তা আলোচনার সুযোগ রাখুন।"
      ),
    },
    {
      id: "hr-priority",
      level: "advanced",
      category: "hr",
      title: b(
        `How would you prioritize two competing requests in ${career.title.en} work?`,
        `${career.title.bn}‑এর কাজে দুটি প্রতিদ্বন্দ্বী অনুরোধ কীভাবে অগ্রাধিকার দেবেন?`
      ),
      answer: b(
        "Clarify deadline, impact and dependencies. Agree on a sequence with the people affected and state how you would revisit it with new evidence.",
        "সময়সীমা, প্রভাব ও নির্ভরতা পরিষ্কার করুন। সংশ্লিষ্টদের সঙ্গে ক্রম ঠিক করে নতুন তথ্য এলে কীভাবে পর্যালোচনা করবেন জানান।"
      ),
      explanation: b(
        "An explicit decision rule gives others a way to understand and challenge the priority.",
        "সুস্পষ্ট সিদ্ধান্তের নিয়ম থাকলে অন্যরা অগ্রাধিকার বুঝতে ও প্রশ্ন করতে পারেন।"
      ),
    },
  ]
}

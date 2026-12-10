import {
  englishText as b,
  findCareer,
  type CareerText,
  type Career,
} from "../../data/career-guide/catalog.ts"
import {
  methods,
  skillCategories,
  type Assessment,
  type Method,
} from "../../data/career-guide/assessment.ts"
import {
  technicalRoadmaps,
  type Milestone,
} from "../../data/career-guide/roadmaps.ts"
import { specialistRoadmaps } from "../../data/career-guide/specialist-roadmaps.ts"
import { getResources } from "../../data/career-guide/resources.ts"
import type { Difficulty } from "../../data/career-guide/interview-types.ts"

const curricula: Record<string, Milestone[]> = {
  ...technicalRoadmaps,
  ...specialistRoadmaps,
}

const fullStackReview: Milestone = {
  title: b("Cross-layer reliability"),
  topics: [
    b("Idempotent booking requests"),
    b("Retry and conflict handling"),
    b("Booking audit history"),
  ],
  project: b("Demonstrate a booking retry after a lost response without creating a duplicate"),
}

export const hasCurriculum = (id: string) => Object.hasOwn(curricula, id)

export type TaskCategory = "study" | "practice" | "project" | "reviewTask"

const methodInstructions: Record<Method, (topic: CareerText) => CareerText> = {
  video: (topic) =>
    b(`Watch a lesson on ${topic.en}. Pause and reproduce one example.`),
  docs: (topic) =>
    b(`Read a reference on ${topic.en} and annotate one working example.`),
  projects: (topic) =>
    b(`Add one use of ${topic.en} to this month’s project and record what changed.`),
  reading: (topic) =>
    b(`Read about ${topic.en} and summarize two points in your own words.`),
  interactive: (topic) =>
    b(`Solve one exercise about ${topic.en}. Check your result and record a correction.`),
}

const fallbackPhases = [
  [
    b("Research the role"),
    b("Role responsibilities"),
    b("Evidence from role descriptions"),
    b("Compare three role descriptions and list recurring tasks"),
  ],
  [
    b("Learn the foundation"),
    b("Vocabulary and workflow"),
    b("Worked examples"),
    b("Recreate one small existing example using cleared sample materials"),
  ],
  [
    b("Practice the workflow"),
    b("Task breakdown"),
    b("Quality checks"),
    b("Complete one end-to-end practice task and record its constraints"),
  ],
  [
    b("Create a project draft"),
    b("Project scope"),
    b("Acceptance criteria"),
    b("Create a first draft and check it against three acceptance criteria"),
  ],
  [
    b("Review and refine"),
    b("Peer feedback"),
    b("Revision priorities"),
    b("Get one review and document changes and remaining limitations"),
  ],
  [
    b("Present your work"),
    b("Portfolio walkthrough"),
    b("Interview rehearsal"),
    b("Present your work in five minutes and write a next-month plan"),
  ],
]

const relevantSkills: Record<string, (keyof typeof skillCategories)[]> = {
  frontend: ["web", "programming"],
  backend: ["programming", "web"],
  fullstack: ["web", "programming"],
  react: ["web", "programming"],
  next: ["web", "programming"],
  mern: ["web", "programming"],
  flutter: ["mobile", "programming"],
  ux: ["ux"],
  marketing: ["marketing", "writing"],
  seo: ["marketing", "writing"],
  analyst: ["data", "office"],
  graphic: ["graphic"],
  government: ["writing", "office"],
  bank: ["office", "data"],
  bcs: ["writing", "communication"],
}

export function careerFor(profile: Assessment): Career {
  const custom = profile.customCareer.trim() || "—"
  return (
    findCareer(profile.career) ?? {
      id: "custom",
      group: "public",
      title: b(custom),
      focus: b(custom),
      artifact: b("a first role-relevant project"),
    }
  )
}

function taskDifficulty(
  level: Assessment["level"],
  month: number,
  project: boolean
): Difficulty {
  if (
    level === "advanced" ||
    (level === "intermediate" && (month >= 3 || project))
  )
    return "advanced"
  return level === "intermediate" ||
    month >= 3 ||
    (level === "basic" && project)
    ? "intermediate"
    : "beginner"
}

function topicActivity(
  topic: CareerText,
  method: Method,
  applied: boolean,
  weeklyMinutes: number,
  finalWeek: boolean
) {
  if (finalWeek) {
    if (weeklyMinutes < 120)
      return b(`Mini version. Set aside one study session: ${topic.en}. Save a small draft and note your next step.`)
    if (applied)
      return b(`${topic.en}. Test one realistic exception and explain a trade-off in your notes.`)
    return b(`${topic.en}. Save evidence of the result and list one improvement.`)
  }
  if (weeklyMinutes < 60)
    return b(`Use a short example to recall one idea about ${topic.en}. Write one sentence showing how you would use it.`)
  if (applied)
    return b(`Use this format: ${methods[method].en}. Compare two approaches to ${topic.en} and record the limitation of your choice.`)
  return methodInstructions[method](topic)
}

function foundation(profile: Assessment, career: Career): CareerText {
  if (profile.education === "ssc" || profile.education === "hsc") {
    return b("Use a school or community example. Explain your choices without relying on specialist vocabulary.")
  }
  if (profile.education === "diploma") {
    return b("Connect the exercise to a lab workflow and retain steps someone else can repeat.")
  }
  if (profile.subject.trim()) {
    return b(`Use an example from ${profile.subject.trim()} to demonstrate ${career.focus.en}.`)
  }
  if (profile.education === "graduate" || profile.education === "masters") {
    return b("Use prior coursework or research as evidence and record one limitation.")
  }
  return b("Pick a familiar campus or local example so you can focus on practicing the workflow.")
}

function languagePractice(profile: Assessment): CareerText {
  if (profile.language === "bn")
    return b("Keep your notes in Bangla and retain English technical keywords for reference.")
  if (profile.language === "en")
    return b("Write your recap in English and check unfamiliar terms against the reference.")
  return b("Keep a short Bangla explanation and an English glossary for new terms.")
}

export function buildRoadmap(profile: Assessment) {
  const career = careerFor(profile)
  const dedicated = hasCurriculum(career.id)
  const base = dedicated
    ? curricula[career.id]
    : fallbackPhases.map(([title, first, second, project]): Milestone => ({
        title,
        topics: [first, career.focus, second],
        project,
      }))
  const custom = profile.customSkills.map((value) =>
    value.trim().toLocaleLowerCase()
  )
  const overlaps =
    profile.skills.some((skill) =>
      relevantSkills[career.id]?.includes(skill)
    ) ||
    base[0].topics.some(
      (topic) =>
        custom.includes(topic.en.toLocaleLowerCase())
    )
  const firstApplied =
    profile.level === "advanced" ||
    profile.level === "intermediate" ||
    (profile.level === "basic" && overlaps)
  const advancedFirst =
    dedicated && firstApplied && career.group === "technology"
  // Verify prerequisite skills through the first applied milestone, then revisit the
  // foundations as a review rather than repeating two months of intro exercises.
  const review = career.id === "fullstack" ? fullStackReview : base[0]
  const ordered = advancedFirst
    ? [base[1], base[2], base[3], review, base[4], base[5]]
    : base
  const weeklyMinutes = profile.minutes * profile.days
  const formats: Method[] = profile.methods.length
    ? profile.methods
    : ["reading", "interactive"]
  const resources = getResources(profile)
  const context = foundation(profile, career)
  const months = ordered.map((milestone, index) => {
    const focused =
      (firstApplied &&
        (index < 2 || (advancedFirst && milestone === review))) ||
      (overlaps && index === 0)
    const weekly = [...milestone.topics, milestone.project].map(
      (topic, week) => {
        const finalWeek = week === 3
        const format = formats[(index + week) % formats.length]
        const category: TaskCategory = finalWeek
          ? "project"
          : focused
            ? "reviewTask"
            : format === "projects" || format === "interactive"
              ? "practice"
              : "study"
        const baseMinutes = Math.min(weeklyMinutes, finalWeek ? 240 : 120)
        const description = topicActivity(
          topic,
          format,
          focused || profile.level === "advanced",
          weeklyMinutes,
          finalWeek
        )
        const linked =
          !finalWeek &&
          (format === "video"
            ? resources.find((item) => item.category === "video")
            : format === "docs" || format === "reading"
              ? resources.find(
                  (item) =>
                    item.category === "official" || item.category === "articles"
                )
              : undefined)
        return {
          id: `m${index + 1}w${week + 1}`,
          title: topic,
          category,
          difficulty: taskDifficulty(profile.level, index, finalWeek),
          minutes: baseMinutes,
          resource: linked || null,
          description,
          extra:
            weeklyMinutes - baseMinutes >= 30 && !finalWeek
              ? b(`Use a second session to practice another example of ${topic.en} and note where your first result differed.`)
              : null,
        }
      }
    )
    return {
      title: milestone.title,
      objectives: milestone.topics,
      project: milestone.project,
      weekly,
      criteria:
        weeklyMinutes < 120
          ? b("Finish the weekly exercises and keep a small project draft with a next step.")
          : b("Complete all four weeks and keep a working project result with a written quality check."),
      outcome: b(`A piece of work you can explain using ${milestone.topics[0].en} and ${milestone.topics[1].en}.`),
    }
  })
  const seen = new Set<string>()
  const skills = months
    .flatMap((month, monthIndex) =>
      month.objectives
        .map((name, index) => {
          if (seen.has(name.en)) return null
          seen.add(name.en)
          return {
            id: `m${monthIndex + 1}s${index + 1}`,
            name,
            month: monthIndex,
            importance: (index === 0 || (index === 1 && monthIndex < 2)
              ? "essential"
              : index === 1 || monthIndex < 3
                ? "important"
                : "bonus") as "essential" | "important" | "bonus",
            minutes: month.weekly[index].minutes,
            description: month.weekly[index].description,
          }
        })
        .filter((skill) => skill !== null)
    )
    .map((skill, index) => ({ ...skill, order: index + 1 }))
  return {
    career,
    dedicated,
    context,
    languagePractice: languagePractice(profile),
    months,
    skills,
    weeklyMinutes,
    resources,
  }
}

export type Roadmap = ReturnType<typeof buildRoadmap>

export function progress(ids: string[], completed: string[]) {
  const known = new Set(completed)
  const count = ids.filter((id) => known.has(id)).length
  return {
    count,
    total: ids.length,
    percent: ids.length ? Math.round((count / ids.length) * 100) : 0,
  }
}

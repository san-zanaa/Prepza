import {
  education,
  levels,
  skillCategories,
  learningLanguages,
  methods,
  emptyAssessment,
  studyDays,
  studyMinutes,
  type Assessment,
} from "../../data/career-guide/assessment.ts"
import { findCareer } from "../../data/career-guide/catalog.ts"
import { getInterviews } from "../../data/career-guide/interviews.ts"
import { buildRoadmap, type Roadmap } from "./roadmap.ts"

export const storageKey = "prepza-career-guide-v1"
export const draftKey = "prepza-career-guide-draft-v1"
export const steps = [
  "academic",
  "experience",
  "target",
  "preferences",
  "review",
] as const
export type Step = (typeof steps)[number]

export interface Draft {
  profile: Assessment
  step: number
}

export interface SavedPlan {
  version: 1
  id: string
  profile: Assessment
  roadmap: Roadmap
  month: number
  completed: string[]
  learned: string[]
  practiced: string[]
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function parse(raw: string | null) {
  try {
    return record(raw ? JSON.parse(raw) : null)
  } catch {
    return {}
  }
}

const clean = (value: unknown, length = 120) =>
  typeof value === "string" ? value.slice(0, length) : ""
const known = <T extends string>(
  options: Record<T, unknown>,
  value: unknown
): value is T => typeof value === "string" && Object.hasOwn(options, value)

function choices<T extends string>(
  value: unknown,
  options: Record<T, unknown>
): T[] {
  return Array.isArray(value)
    ? [...new Set(value.filter((item): item is T => known(options, item)))]
    : []
}

function list(value: unknown, max: number, length: number): string[] {
  return Array.isArray(value)
    ? [
        ...new Set(
          value
            .slice(0, max)
            .map((item) => clean(item, length).trim())
            .filter(Boolean)
        ),
      ]
    : []
}

function numberOption(value: unknown, options: number[], fallback: number) {
  return typeof value === "number" && options.includes(value) ? value : fallback
}

function sanitizeProfile(value: unknown): Assessment {
  const data = record(value)
  const career = clean(data.career, 40)
  return {
    education: known(education, data.education) ? data.education : "",
    subject: clean(data.subject),
    institution: clean(data.institution),
    year: clean(data.year, 4),
    studyLevel: clean(data.studyLevel),
    level: known(levels, data.level) ? data.level : "",
    skills: choices(data.skills, skillCategories),
    customSkills: list(data.customSkills, 15, 60),
    career: career === "custom" || findCareer(career) ? career : "",
    customCareer: clean(data.customCareer),
    minutes: numberOption(data.minutes, studyMinutes, emptyAssessment.minutes),
    days: numberOption(data.days, studyDays, emptyAssessment.days),
    language: known(learningLanguages, data.language)
      ? data.language
      : emptyAssessment.language,
    methods: choices(data.methods, methods),
  }
}

export function validation(profile: Assessment, step: Step) {
  if (step === "academic") {
    if (!profile.education) return "requiredEducation"
    const year = profile.year
      .trim()
      .replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)))
    if (
      year &&
      (!/^\d{4}$/.test(year) ||
        Number(year) < 1900 ||
        Number(year) > new Date().getFullYear() + 15)
    )
      return "invalidYear"
  }
  if (step === "experience" && !profile.level) return "requiredLevel"
  if (
    step === "target" &&
    (profile.career === "custom"
      ? !profile.customCareer.trim()
      : !findCareer(profile.career))
  )
    return "requiredCareer"
}

export function decodeDraft(raw: string | null): Draft | null {
  const data = parse(raw)
  if (data.version !== 1) return null
  const profile = sanitizeProfile(data.profile)
  const savedStep = numberOption(data.step, [0, 1, 2, 3, 4], 0)
  const firstInvalid = steps.findIndex((step) => validation(profile, step))
  return {
    profile,
    step: firstInvalid < 0 ? savedStep : Math.min(savedStep, firstInvalid),
  }
}

export function decodePlan(raw: string | null): SavedPlan | null {
  const data = parse(raw)
  const id = clean(data.id, 80)
  if (data.version !== 1 || !id) return null
  const profile = sanitizeProfile(data.profile)
  if (steps.some((step) => validation(profile, step))) return null
  const currentRoadmap = buildRoadmap(profile)
  // Treat persisted curriculum data as untrusted, including external URLs.
  // Rebuild when stored content is missing or differs from the versioned catalog.
  const roadmap =
    JSON.stringify(data.roadmap) === JSON.stringify(currentRoadmap)
      ? (data.roadmap as Roadmap)
      : currentRoadmap
  const tasks = new Set(
    roadmap.months.flatMap((month) => month.weekly.map((task) => task.id))
  )
  const skills = new Set(roadmap.skills.map((skill) => skill.id))
  const questions = new Set(
    getInterviews(roadmap.career).map((question) => question.id)
  )
  return {
    version: 1,
    id,
    profile,
    roadmap,
    month: numberOption(data.month, [0, 1, 2, 3, 4, 5], 0),
    completed: list(data.completed, 100, 30).filter((id) => tasks.has(id)),
    learned: list(data.learned, 100, 30).filter((id) => skills.has(id)),
    practiced: list(data.practiced, 100, 30).filter((id) => questions.has(id)),
  }
}

export function emptyProgress() {
  return { month: 0, completed: [], learned: [], practiced: [] } satisfies Pick<
    SavedPlan,
    "month" | "completed" | "learned" | "practiced"
  >
}

export function toggleId(ids: string[], id: string, marked: boolean) {
  return marked
    ? [...new Set([...ids, id])]
    : ids.filter((value) => value !== id)
}

import type { Language } from "@/types"

export const cvTemplates = ["classic", "modern", "executive"] as const
export type CvTemplate = (typeof cvTemplates)[number]

export const levels = ["ssc", "hsc", "honors", "masters"] as const
export const skillCategories = [
  "technical",
  "soft",
  "languages",
  "tools",
] as const
export const employmentTypes = [
  "fullTime",
  "partTime",
  "internship",
  "contract",
  "freelance",
  "volunteer",
] as const
export const resultTypes = ["gpa", "cgpa", "division", "grade"] as const

export const personalFields = [
  "fullName",
  "professionalTitle",
  "email",
  "phone",
  "location",
  "linkedin",
  "github",
  "website",
] as const
export const sectionFields = {
  education: [
    "level",
    "degree",
    "institution",
    "board",
    "major",
    "year",
    "resultType",
    "result",
    "scale",
  ],
  skills: ["skill", "category"],
  projects: [
    "projectName",
    "description",
    "technologies",
    "website",
    "github",
    "start",
    "end",
  ],
  experience: [
    "jobTitle",
    "company",
    "employment",
    "location",
    "start",
    "end",
    "achievements",
  ],
  references: [
    "fullName",
    "designation",
    "organization",
    "email",
    "phone",
    "relationship",
  ],
  certifications: ["name", "organization", "year", "website"],
  awards: ["name", "organization", "year", "description"],
  volunteering: ["jobTitle", "organization", "start", "end", "description"],
  publications: ["name", "organization", "year", "website"],
  languages: ["name", "proficiency"],
} as const
export type CvSection = keyof typeof sectionFields
export type CvField =
  (typeof personalFields)[number] | (typeof sectionFields)[CvSection][number]
export const coreSections = [
  "education",
  "skills",
  "projects",
  "experience",
  "references",
] as const
export const extraSections = [
  "certifications",
  "awards",
  "volunteering",
  "publications",
  "languages",
] as const
export const cvSections = [...coreSections, ...extraSections] as const
export type CvOption = (
  | typeof levels
  | typeof skillCategories
  | typeof employmentTypes
  | typeof resultTypes
)[number]
export const cvOptions: Partial<Record<CvField, readonly CvOption[]>> = {
  level: levels,
  category: skillCategories,
  employment: employmentTypes,
  resultType: resultTypes,
}
export const MAX_CV_ENTRIES = 25
export const MAX_CV_BYTES = 96 * 1024
export const MAX_CV_PHOTO_LENGTH = 36_000
export const CV_SUMMARY_LIMIT = 4_000

export type CvFields = Partial<Record<CvField, string>>
export type CvEntry = { id: string; fields: CvFields; current?: boolean }
export type Cv = {
  title: string
  personal: CvFields
  summary: string
  sections: Record<CvSection, CvEntry[]>
  extra: (typeof extraSections)[number][]
  template: CvTemplate
  language: Language
  photo: string
  showPhoto: boolean
  pageNumbers: boolean
  manualEducation: boolean
  referencesOnRequest: boolean
  sample: boolean
}
export type SavedCv = {
  id: string
  revision: number
  updatedAt: string
  cv: Cv
}
export type CvSummary = {
  id: string
  title: string
  revision: number
  updatedAt: string
}

export function blankCv(language: Language): Cv {
  return {
    title: "",
    personal: {},
    summary: "",
    sections: {
      education: [],
      skills: [],
      projects: [],
      experience: [],
      references: [],
      certifications: [],
      awards: [],
      volunteering: [],
      publications: [],
      languages: [],
    },
    extra: [],
    template: "classic",
    language,
    photo: "",
    showPhoto: false,
    pageNumbers: false,
    manualEducation: false,
    referencesOnRequest: false,
    sample: false,
  }
}

export function newCvEntry(section: CvSection): CvEntry {
  return {
    id: crypto.randomUUID(),
    fields: section === "education" ? { level: "ssc" } : {},
    ...(section === "experience" ? { current: false } : {}),
  }
}

export function normalizedDigits(value: string) {
  return value.replace(/[০-৯]/g, (digit) =>
    String(digit.charCodeAt(0) - 0x09e6)
  )
}

export function orderedEducation(entries: CvEntry[], manual: boolean) {
  if (manual) return entries
  return entries.toSorted((a, b) => {
    const year = (entry: CvEntry) =>
      Number(normalizedDigits(entry.fields.year?.trim() ?? "")) || 0
    const level = (entry: CvEntry) =>
      levels.findIndex((choice) => choice === entry.fields.level)
    return year(b) - year(a) || level(b) - level(a)
  })
}

export const urlFields: readonly CvField[] = ["website", "linkedin", "github"]
export const longFields: readonly CvField[] = ["description", "achievements"]

export function cvFieldLimit(field: CvField) {
  if (longFields.includes(field)) return 5_000
  if (urlFields.includes(field)) return 512
  if (field === "result" || field === "scale" || field === "phone") return 40
  if (field === "year") return 4
  if (field === "start" || field === "end") return 7
  return 254
}

export function cvLink(value: string) {
  if (!/^https?:\/\//i.test(value.trim())) return
  try {
    const url = new URL(value.trim())
    return ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : undefined
  } catch {
    return undefined
  }
}

export function isCvMonth(value: string) {
  return /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value)
}

export function cvFieldError(
  field: CvField,
  fields: CvFields,
  current?: boolean
) {
  const value = fields[field]?.trim()
  if (!value || (field === "end" && current)) return
  if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    return "email"
  if (urlFields.includes(field) && !cvLink(value)) return "url"
  if (field === "year" && !/^[1-9]\d{3}$/.test(normalizedDigits(value)))
    return "year"
  if ((field === "start" || field === "end") && !isCvMonth(value))
    return "month"
  if (
    field === "end" &&
    fields.start &&
    isCvMonth(fields.start) &&
    value < fields.start
  )
    return "dateOrder"
  if (
    field === "scale" ||
    (field === "result" && ["gpa", "cgpa"].includes(fields.resultType ?? ""))
  ) {
    const numeric = normalizedDigits(value)
    const number = Number(numeric)
    if (
      !/^\d+(\.\d+)?$/.test(numeric) ||
      !Number.isFinite(number) ||
      (field === "scale" && number <= 0)
    )
      return "number"
    const scale = Number(normalizedDigits(fields.scale?.trim() ?? ""))
    if (field === "result" && scale > 0 && number > scale) return "scale"
  }
}

export function hasCvErrors(cv: Cv) {
  const check = (fields: CvFields, current?: boolean) =>
    (Object.keys(fields) as CvField[]).some((field) =>
      cvFieldError(field, fields, current)
    )
  return (
    check(cv.personal) ||
    [...coreSections, ...cv.extra].some(
      (section) =>
        !(section === "references" && cv.referencesOnRequest) &&
        cv.sections[section].some((entry) => check(entry.fields, entry.current))
    )
  )
}

export function cvSuggestions(cv: Cv) {
  const filled = (section: CvSection) =>
    cv.sections[section].some((entry) =>
      Object.entries(entry.fields).some(
        ([key, value]) =>
          !["level", "category", "resultType", "employment"].includes(key) &&
          value.trim()
      )
    )
  return {
    contact: Boolean(cv.personal.email?.trim() || cv.personal.phone?.trim()),
    summary: Boolean(cv.summary.trim()),
    education: filled("education"),
    skills: filled("skills"),
    experience:
      filled("experience") || filled("projects") || filled("volunteering"),
  }
}

export function cvFilename(name: string) {
  const safe = name
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "_")
    .replace(/^_+|_+$/g, "")
  return safe ? `${Array.from(safe).slice(0, 80).join("")}_CV` : "Prepza_CV"
}

import type { Language } from "@/types"

export const cvTemplates = [
  "classic",
  "modern",
  "executive",
  "academic",
  "student",
  "fresh",
  "corporate",
  "monochrome",
] as const
export type CvTemplate = (typeof cvTemplates)[number]

/**
 * Templates that stay plain, single-column and free of background fills so a
 * strict ATS parser can read the extracted text in a predictable order.
 */
export const atsTemplates: readonly CvTemplate[] = [
  "classic",
  "modern",
  "executive",
  "academic",
  "monochrome",
]

/** The four document flavours the shared editor can produce. */
export const docKinds = ["cv", "resume", "student", "fresh"] as const
export type DocKind = (typeof docKinds)[number]

/** Suffix appended to the suggested PDF file name for each document type. */
export const docSuffixes: Record<DocKind, string> = {
  cv: "CV",
  resume: "Resume",
  student: "Student_CV",
  fresh: "Fresh_Graduate_CV",
}

export const levels = ["ssc", "hsc", "diploma", "honors", "masters", "other"] as const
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
  coursework: ["name"],
  extracurricular: ["name", "organization", "year", "description"],
  training: ["name", "organization", "year", "description"],
} as const
export type CvSection = keyof typeof sectionFields
export type CvHeadingKey = CvSection | "summary"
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
  "coursework",
  "extracurricular",
  "training",
] as const
export const cvSections = [...coreSections, ...extraSections] as const

export type ExtraSection = (typeof extraSections)[number]

/**
 * Default active sections (in order) for each document type. Entries outside a
 * preset are never dropped — see `applyDocKind`.
 */
export const docPresets: Record<
  DocKind,
  { sections: readonly CvSection[]; template: CvTemplate }
> = {
  cv: {
    sections: [
      ...coreSections,
      "certifications",
      "awards",
      "volunteering",
      "publications",
      "languages",
    ],
    template: "classic",
  },
  resume: {
    sections: [
      "education",
      "skills",
      "experience",
      "projects",
      "certifications",
      "awards",
    ],
    template: "modern",
  },
  student: {
    sections: [
      "education",
      "awards",
      "projects",
      "skills",
      "extracurricular",
      "volunteering",
      "certifications",
      "languages",
      "references",
    ],
    template: "student",
  },
  fresh: {
    sections: [
      "education",
      "coursework",
      "projects",
      "experience",
      "volunteering",
      "skills",
      "certifications",
      "awards",
      "extracurricular",
      "references",
    ],
    template: "fresh",
  },
}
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
  /** Resume only: the role this document is targeting. */
  targetPosition: string
  sections: Record<CvSection, CvEntry[]>
  /** Legacy mirror of `sectionOrder`, kept in sync for older saved documents. */
  extra: ExtraSection[]
  /** Source of truth for which sections appear and in what order. */
  sectionOrder: CvSection[]
  /** Optional user overrides for section headings. */
  headings: Partial<Record<CvHeadingKey, string>>
  docKind: DocKind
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

export function blankCv(language: Language, docKind: DocKind = "cv"): Cv {
  const preset = docPresets[docKind]
  return {
    title: "",
    personal: {},
    summary: "",
    targetPosition: "",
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
      coursework: [],
      extracurricular: [],
      training: [],
    },
    sectionOrder: [...preset.sections],
    extra: preset.sections.filter((section) =>
      extraSections.some((option) => option === section)
    ) as ExtraSection[],
    headings: {},
    docKind,
    template: preset.template,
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

/** Keeps `extra` mirroring the optional sections that are currently active. */
export function sectionOrderChange(
  cv: Cv,
  order: CvSection[]
): Pick<Cv, "sectionOrder" | "extra"> {
  return {
    sectionOrder: order,
    extra: order.filter((section) =>
      extraSections.some((option) => option === section)
    ) as ExtraSection[],
  }
}

export function enableSection(cv: Cv, section: CvSection) {
  return cv.sectionOrder.includes(section)
    ? {}
    : sectionOrderChange(cv, [...cv.sectionOrder, section])
}

export function disableSection(cv: Cv, section: CvSection) {
  return sectionOrderChange(
    cv,
    cv.sectionOrder.filter((option) => option !== section)
  )
}

export function moveSection(cv: Cv, index: number, offset: number) {
  const order = [...cv.sectionOrder]
  const target = index + offset
  if (index < 0 || index >= order.length || target < 0 || target >= order.length)
    return {}
  const [section] = order.splice(index, 1)
  order.splice(target, 0, section)
  return sectionOrderChange(cv, order)
}

/**
 * Retargets a document at another type without dropping content: preset
 * sections come first, and any other section that already holds entries is
 * appended so nothing the user typed disappears.
 */
export function applyDocKind(cv: Cv, docKind: DocKind): Partial<Cv> {
  const preset = docPresets[docKind].sections
  const carried = cvSections.filter(
    (section) => !preset.includes(section) && cv.sections[section].length > 0
  )
  return { docKind, ...sectionOrderChange(cv, [...preset, ...carried]) }
}

/** Restores fields added after a document was saved, without losing data. */
export function normalizeCv(cv: Cv): Cv {
  const legacyOrder: CvSection[] = [...coreSections, ...cv.extra]
  const source: CvSection[] = Array.isArray(cv.sectionOrder)
    ? cv.sectionOrder
    : legacyOrder
  const sectionOrder: CvSection[] = []
  for (const section of source) {
    if (cvSections.includes(section) && !sectionOrder.includes(section)) {
      sectionOrder.push(section)
    }
  }
  if (!sectionOrder.length) sectionOrder.push(...legacyOrder)
  const sections = {} as Cv["sections"]
  for (const section of cvSections) {
    sections[section] = cv.sections[section] ?? []
  }
  return {
    ...cv,
    sections,
    targetPosition:
      typeof cv.targetPosition === "string" ? cv.targetPosition : "",
    headings: cv.headings && typeof cv.headings === "object" ? cv.headings : {},
    docKind: docKinds.includes(cv.docKind) ? cv.docKind : "cv",
    sectionOrder,
    extra: sectionOrder.filter((section) =>
      extraSections.some((option) => option === section)
    ) as ExtraSection[],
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

/** Sections currently visible on the document, in display order. */
export function activeSections(cv: Cv): CvSection[] {
  return cv.sectionOrder?.length
    ? cv.sectionOrder
    : [...coreSections, ...cv.extra]
}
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
    activeSections(cv).some(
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

export function documentFilename(base: string, suffix: string) {
  const safe = base
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "_")
    .replace(/^_+|_+$/g, "")
  const name = Array.from(safe).slice(0, 80).join("")
  if (!name) return `Prepza_${suffix}`
  return name.toLowerCase().endsWith(suffix.toLowerCase())
    ? name
    : `${name}_${suffix}`
}

export function cvFilename(name: string) {
  return documentFilename(name, "CV")
}

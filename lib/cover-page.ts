import type { TranslationKey } from "@/data/translations"
import type { Language } from "@/types"

export const coverTypes = ["assignment", "lab"] as const
export type CoverType = (typeof coverTypes)[number]

export const coverTemplatesByType = {
  assignment: [
    "classic",
    "modern",
    "gold",
    "geometric",
    "burgundy",
    "royalNavy",
    "editorial",
    "minimalBeige",
    "corporateBlue",
    "premiumMonochrome",
  ],
  lab: [
    "lab",
    "engineering",
    "scientificMinimal",
    "modernTechnical",
    "elegantNavy",
    "greenResearch",
    "geometricScience",
    "professionalGray",
    "academicResearch",
    "premiumTechnical",
  ],
} as const
export type CoverTemplateFor<Type extends CoverType> =
  (typeof coverTemplatesByType)[Type][number]
export type CoverTemplate = CoverTemplateFor<CoverType>

type CoverTemplateDefaults = { [Type in CoverType]: CoverTemplateFor<Type> }
export const defaultTemplates: Record<CoverType, CoverTemplate> = {
  assignment: "classic",
  lab: "lab",
} satisfies CoverTemplateDefaults

export const formSections = [
  { id: "institution", fields: ["institutionName", "departmentName"] },
  {
    id: "student",
    fields: [
      "studentName",
      "studentId",
      "registration",
      "session",
      "semester",
      "group",
    ],
  },
  {
    id: "course",
    fields: [
      "courseTitle",
      "courseCode",
      "assignmentTitle",
      "assignmentNumber",
      "experimentNumber",
      "experimentTitle",
      "experimentDate",
    ],
  },
  {
    id: "teacher",
    fields: ["teacherName", "designation", "teacherDepartment"],
  },
  { id: "submission", fields: ["submissionDate", "academicSession"] },
] as const

export type CoverField = (typeof formSections)[number]["fields"][number]
export type CoverValues = Partial<Record<CoverField, string>>
type FieldError = "cover.error.required" | "cover.error.date"
export type CoverErrors = Partial<Record<CoverField, FieldError>>
type Translate = (key: TranslationKey) => string

const assignmentFields: CoverField[] = [
  "assignmentTitle",
  "assignmentNumber",
  "academicSession",
]
const labFields: CoverField[] = [
  "group",
  "experimentNumber",
  "experimentTitle",
  "experimentDate",
]
const optionalFields: CoverField[] = [
  "registration",
  "session",
  "semester",
  "group",
  "assignmentNumber",
  "experimentDate",
  "academicSession",
]

export function isActiveField(field: CoverField, type: CoverType) {
  return !(type === "lab" ? assignmentFields : labFields).includes(field)
}

export function isRequiredField(field: CoverField, type: CoverType) {
  return (
    !optionalFields.includes(field) &&
    (field !== "teacherDepartment" || type === "lab")
  )
}

export function isDateField(field: CoverField) {
  return field === "submissionDate" || field === "experimentDate"
}

function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000"))
    return null
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value)
    ? date
    : null
}

export function validateCover(
  values: CoverValues,
  type: CoverType,
  invalidDates: Partial<Record<CoverField, boolean>>
) {
  const errors: CoverErrors = {}
  for (const { fields } of formSections) {
    for (const field of fields) {
      if (!isActiveField(field, type)) continue
      const value = values[field]?.trim()
      if (
        isDateField(field) &&
        (invalidDates[field] || (value && !parseDate(value)))
      ) {
        errors[field] = "cover.error.date"
      } else if (!value && isRequiredField(field, type)) {
        errors[field] = "cover.error.required"
      }
    }
  }
  return errors
}

export function fieldLimit(field: CoverField) {
  if (
    [
      "institutionName",
      "courseTitle",
      "assignmentTitle",
      "experimentTitle",
    ].includes(field)
  )
    return 180
  if (
    [
      "departmentName",
      "studentName",
      "teacherName",
      "designation",
      "teacherDepartment",
    ].includes(field)
  )
    return 100
  return 40
}

export const coverSample: Record<Language, CoverValues> = {
  en: {
    institutionName: "Dhaka City College",
    departmentName: "Department of Computer Science",
    studentName: "Nusrat Jahan",
    studentId: "2026-047",
    registration: "241016327",
    session: "2025–2026",
    semester: "2nd semester",
    group: "Section B",
    courseTitle: "Digital Logic Design",
    courseCode: "CSE 221",
    assignmentTitle: "Boolean Algebra and Logic Minimization",
    assignmentNumber: "02",
    experimentTitle: "Verification of De Morgan’s Theorems",
    experimentNumber: "03",
    experimentDate: "2026-11-18",
    teacherName: "Farhana Akter",
    designation: "Lecturer",
    teacherDepartment: "Department of Computer Science",
    submissionDate: "2026-11-25",
    academicSession: "2025–2026",
  },
  bn: {
    institutionName: "ঢাকা সিটি কলেজ",
    departmentName: "কম্পিউটার বিজ্ঞান বিভাগ",
    studentName: "নুসরাত জাহান",
    studentId: "২০২৬-০৪৭",
    registration: "২৪১০১৬৩২৭",
    session: "২০২৫–২০২৬",
    semester: "২য় সেমিস্টার",
    group: "শাখা বি",
    courseTitle: "ডিজিটাল লজিক ডিজাইন",
    courseCode: "CSE 221",
    assignmentTitle: "বুলিয়ান বীজগণিত ও লজিক সরলীকরণ",
    assignmentNumber: "০২",
    experimentTitle: "ডি মরগ্যানের উপপাদ্য যাচাই",
    experimentNumber: "০৩",
    experimentDate: "2026-11-18",
    teacherName: "ফারহানা আক্তার",
    designation: "প্রভাষক",
    teacherDepartment: "কম্পিউটার বিজ্ঞান বিভাগ",
    submissionDate: "2026-11-25",
    academicSession: "২০২৫–২০২৬",
  },
}

export function getCoverContent(
  values: CoverValues,
  type: CoverType,
  language: Language,
  t: Translate
) {
  const read = (field: CoverField) => values[field]?.trim() ?? ""
  const row = (field: CoverField) => {
    const value = read(field)
    if (!value) return ""
    if (!isDateField(field)) return `${t(`cover.field.${field}`)}: ${value}`

    const date = parseDate(value)
    if (!date) return ""
    const formatted = new Intl.DateTimeFormat(
      language === "bn" ? "bn-BD" : "en-GB",
      {
        dateStyle: "long",
        timeZone: "UTC",
      }
    ).format(date)
    return `${t(`cover.field.${field}`)}: ${formatted}`
  }

  return {
    institution: read("institutionName") || t("cover.field.institutionName"),
    department: read("departmentName"),
    kind: t(`cover.type.${type}`),
    topic: read(type === "lab" ? "experimentTitle" : "assignmentTitle"),
    number: row(type === "lab" ? "experimentNumber" : "assignmentNumber"),
    course: [
      row("courseTitle"),
      row("courseCode"),
      type === "lab" ? row("experimentDate") : "",
    ].filter(Boolean),
    teacher: {
      label: t("cover.submittedTo"),
      name: read("teacherName"),
      details: [read("designation"), read("teacherDepartment")].filter(Boolean),
    },
    student: {
      label: t("cover.submittedBy"),
      name: read("studentName"),
      details: [
        row("studentId"),
        row("registration"),
        row("session"),
        row("semester"),
        type === "lab" ? row("group") : "",
      ].filter(Boolean),
    },
    submission: [
      row("submissionDate"),
      type === "assignment" ? row("academicSession") : "",
    ].filter(Boolean),
  }
}

export type CoverContent = ReturnType<typeof getCoverContent>

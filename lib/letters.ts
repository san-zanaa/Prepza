import { translations, type TranslationKey } from "@/data/translations"
import type { Language } from "@/types"

/**
 * Shared model for every career letter (cover letter, job application,
 * resignation, reference). Letters are stored in the browser only — they never
 * leave the device — and render through the same A4 block engine as CVs.
 */

export const letterKinds = [
  "cover",
  "job-application",
  "resignation",
  "reference",
] as const
export type LetterKind = (typeof letterKinds)[number]

export const letterTemplates = ["business", "modern", "compact"] as const
export type LetterTemplate = (typeof letterTemplates)[number]

export const letterStyles = [
  "formal",
  "concise",
  "short",
  "appreciative",
  "banglaFormal",
] as const
export type LetterStyle = (typeof letterStyles)[number]

/** Writing styles each letter type actually supports. */
export const letterStylesFor: Record<LetterKind, readonly LetterStyle[]> = {
  cover: ["formal", "concise", "banglaFormal"],
  "job-application": ["formal", "concise", "banglaFormal"],
  resignation: ["formal", "short", "appreciative", "banglaFormal"],
  reference: ["formal"],
}

export const letterFieldIds = [
  "applicantName",
  "applicantEmail",
  "applicantPhone",
  "applicantLocation",
  "applicantAddress",
  "recipientName",
  "recipientDesignation",
  "recipientOrganization",
  "companyName",
  "companyAddress",
  "jobPosition",
  "jobReference",
  "adReference",
  "relevantSkills",
  "relevantExperience",
  "qualifications",
  "interestReason",
  "achievement",
  "additionalMessage",
  "additionalInfo",
  "additionalContext",
  "phone",
  "email",
  "employeeName",
  "employeePosition",
  "managerName",
  "managerDesignation",
  "resignationDate",
  "lastWorkingDay",
  "reason",
  "noticePeriod",
  "refereeName",
  "refereeDesignation",
  "refereeOrganization",
  "refereeEmail",
  "refereePhone",
  "relationship",
  "candidateName",
  "targetPosition",
  "skills",
  "strengths",
  "achievements",
  "durationKnown",
] as const
export type LetterField = (typeof letterFieldIds)[number]

export const letterFields: Record<LetterKind, readonly LetterField[]> = {
  cover: [
    "applicantName",
    "applicantEmail",
    "applicantPhone",
    "applicantLocation",
    "recipientName",
    "recipientDesignation",
    "companyName",
    "jobPosition",
    "jobReference",
    "relevantSkills",
    "relevantExperience",
    "interestReason",
    "achievement",
    "additionalMessage",
  ],
  "job-application": [
    "applicantName",
    "applicantAddress",
    "phone",
    "email",
    "recipientName",
    "recipientDesignation",
    "companyName",
    "companyAddress",
    "jobPosition",
    "adReference",
    "qualifications",
    "relevantExperience",
    "additionalInfo",
  ],
  resignation: [
    "employeeName",
    "employeePosition",
    "companyName",
    "managerName",
    "managerDesignation",
    "resignationDate",
    "lastWorkingDay",
    "noticePeriod",
    "reason",
    "additionalMessage",
  ],
  reference: [
    "refereeName",
    "refereeDesignation",
    "refereeOrganization",
    "refereeEmail",
    "refereePhone",
    "relationship",
    "durationKnown",
    "candidateName",
    "targetPosition",
    "recipientName",
    "recipientOrganization",
    "skills",
    "strengths",
    "achievements",
    "additionalContext",
  ],
}

const dateFields: readonly LetterField[] = ["resignationDate", "lastWorkingDay"]
const emailFields: readonly LetterField[] = [
  "email",
  "applicantEmail",
  "refereeEmail",
]

export const paragraphLabelKeys = {
  greeting: "letter.para.greeting",
  opening: "letter.para.opening",
  qualifications: "letter.para.qualifications",
  interest: "letter.para.interest",
  achievement: "letter.para.achievement",
  additional: "letter.para.additional",
  closing: "letter.para.closing",
  statement: "letter.para.statement",
  dates: "letter.para.dates",
  appreciation: "letter.para.appreciation",
  reason: "letter.para.reason",
  relationship: "letter.para.relationship",
  assessment: "letter.para.assessment",
  custom: "letter.para.custom",
} as const satisfies Record<string, TranslationKey>
export type ParagraphLabelKey =
  (typeof paragraphLabelKeys)[keyof typeof paragraphLabelKeys]

const allowedLabels = new Set<string>(
  Object.values(paragraphLabelKeys)
)

export type LetterParagraph = {
  id: string
  label: ParagraphLabelKey
  text: string
}

export type Letter = {
  kind: LetterKind
  title: string
  template: LetterTemplate
  style: LetterStyle
  language: Language
  /** ISO date (YYYY-MM-DD) shown at the top of the letter. */
  date: string
  fields: Partial<Record<LetterField, string>>
  subject: string
  signoff: string
  paragraphs: LetterParagraph[]
  sample: boolean
}

/** Suffix used for the suggested PDF file name of each letter type. */
export const letterSuffixes: Record<LetterKind, string> = {
  cover: "Cover_Letter",
  "job-application": "Job_Application_Letter",
  resignation: "Resignation_Letter",
  reference: "Reference_Letter_Draft",
}

const defaultTitles: Record<LetterKind, { en: string; bn: string }> = {
  cover: { en: "Cover Letter", bn: "কভার লেটার" },
  "job-application": {
    en: "Job Application Letter",
    bn: "চাকরির আবেদনপত্র",
  },
  resignation: { en: "Resignation Letter", bn: "পদত্যাগপত্র" },
  reference: { en: "Reference Letter Draft", bn: "রেফারেন্স লেটার খসড়া" },
}

export function defaultLetterTitle(kind: LetterKind, language: Language) {
  return defaultTitles[kind][language]
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function formatLetterDate(value: string, language: Language): string {
  if (!isIsoDate(value)) return value
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`))
}

/** Inline validation messages for letter fields. */
export function letterFieldError(
  field: LetterField,
  value: string
): TranslationKey | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (emailFields.includes(field) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(trimmed))
    return "cv.validation.email"
  if (dateFields.includes(field) && !isIsoDate(trimmed))
    return "letter.validation.date"
  return null
}

export function hasLetterErrors(letter: Letter): boolean {
  return letterFields[letter.kind].some(
    (field) => letterFieldError(field, letter.fields[field] ?? "") !== null
  )
}

/** True when the letter holds anything worth confirming before a reset. */
export function hasLetterContent(letter: Letter): boolean {
  return (
    Object.values(letter.fields).some((value) => Boolean(value?.trim())) ||
    letter.paragraphs.some((paragraph) => Boolean(paragraph.text.trim()))
  )
}

type LetterDraft = Pick<Letter, "subject" | "signoff" | "paragraphs">

const ensurePeriod = (text: string) => {
  const trimmed = text.trim()
  if (!trimmed) return trimmed
  return /[.!?।]$/u.test(trimmed) ? trimmed : `${trimmed}.`
}

/** Subject lines read better without a trailing full stop. */
const subjectOf = (text: string) => text.trim().replace(/[.\s]+$/u, "")

/**
 * Builds a first draft from whatever the user supplied. Missing information is
 * filled with an editable `[Field label]` placeholder — never invented facts.
 */
export function generateDraft(letter: Letter): LetterDraft {
  const t = translations[letter.language]
  const bn = letter.language === "bn" || letter.style === "banglaFormal"
  const short =
    letter.style === "concise" || letter.style === "short"
  const appreciative = letter.style === "appreciative"
  const fields = letter.fields
  const value = (field: LetterField) => fields[field]?.trim() ?? ""
  const v = (field: LetterField) =>
    value(field) || `[${t[`letter.field.${field}`]}]`
  const para = (
    label: keyof typeof paragraphLabelKeys,
    text: string
  ): LetterParagraph => ({
    id: crypto.randomUUID(),
    label: paragraphLabelKeys[label],
    text: text.trim(),
  })
  const nameOf = (field: LetterField) =>
    bn
      ? `প্রিয় ${v(field)},`
      : `Dear ${v(field)},`

  switch (letter.kind) {
    case "cover": {
      const company = v("companyName")
      const position = v("jobPosition")
      const reference = value("jobReference")
      const experience = value("relevantExperience") || v("relevantExperience")
      const skills = value("relevantSkills") || v("relevantSkills")
      const interest = value("interestReason") || v("interestReason")
      const achievement = value("achievement")
      const extra = value("additionalMessage")
      const paragraphs: LetterParagraph[] = [
        para("greeting", nameOf("recipientName")),
        para(
          "opening",
          ensurePeriod(
            bn
              ? `${company} প্রতিষ্ঠানের ${position} পদে আবেদন করছি।${
                  reference ? ` চাকরির রেফারেন্স: ${reference}।` : ""
                }`
              : short
                ? `I am applying for the ${position} role at ${company}.`
                : `I am writing to apply for the position of ${position} at ${company}.${
                    reference ? ` The job reference is ${reference}.` : ""
                  }`
          )
        ),
        para(
          "qualifications",
          ensurePeriod(
            bn
              ? `আমার পটভূমি এই পদের সঙ্গে মানানসই বলে মনে করি। ${experience} আমার মূল দক্ষতা: ${skills}।`
              : short
                ? `${experience} My key skills: ${skills}.`
                : `I believe my background fits this role well. ${experience} My key skills include ${skills}.`
          )
        ),
        para(
          "interest",
          ensurePeriod(
            bn
              ? `এই সুযোগটি আমার কাছে আকর্ষণীয় কারণ ${interest}`
              : short
                ? interest
                : `This opportunity interests me because ${interest}.`
          )
        ),
      ]
      if (achievement)
        paragraphs.push(
          para("achievement", bn ? achievement : ensurePeriod(achievement))
        )
      if (extra) paragraphs.push(para("additional", extra))
      paragraphs.push(
        para(
          "closing",
          bn
            ? short
              ? "আপনার সময়ের জন্য ধন্যবাদ। শীঘ্রই উত্তর আশা করি।"
              : "আমার আবেদন বিবেচনার জন্য ধন্যবাদ। আমার অবদান নিয়ে আলোচনার সুযোগ পেলে আনন্দ হবে।"
            : short
              ? "Thank you for your time. I look forward to your reply."
              : "Thank you for your time and consideration. I look forward to hearing from you."
        )
      )
      return {
        subject: subjectOf(
          bn
            ? `${position} পদের জন্য আবেদন${reference ? ` (রেফারেন্স: ${reference})` : ""}`
            : reference
              ? `Application for ${position} (Ref: ${reference})`
              : `Application for ${position}`
        ),
        signoff: bn ? "সাদরে," : "Sincerely,",
        paragraphs,
      }
    }

    case "job-application": {
      const company = v("companyName")
      const position = v("jobPosition")
      const adReference = value("adReference")
      const qualifications = value("qualifications") || v("qualifications")
      const experience = value("relevantExperience") || v("relevantExperience")
      const extra = value("additionalInfo")
      const paragraphs: LetterParagraph[] = [
        para("greeting", nameOf("recipientName")),
        para(
          "opening",
          ensurePeriod(
            bn
              ? `${company} প্রতিষ্ঠানের ${position} পদে আবেদন করছি।${
                  adReference ? ` বিজ্ঞাপনের রেফারেন্স: ${adReference}।` : ""
                }`
              : short
                ? `I am applying for the ${position} position at ${company}.`
                : `I wish to apply for the position of ${position} at ${company}.${
                    adReference ? ` Advertisement reference: ${adReference}.` : ""
                  }`
          )
        ),
        para(
          "qualifications",
          ensurePeriod(
            bn
              ? `আমি এই পদের যোগ্যতা পূরণ করি বলে মনে করি। ${qualifications} ${experience}`
              : short
                ? `${qualifications} ${experience}`
                : `I believe I meet the requirements for this position. ${qualifications} ${experience}`
          )
        ),
      ]
      if (extra) paragraphs.push(para("additional", extra))
      paragraphs.push(
        para(
          "closing",
          bn
            ? short
              ? "বিবেচনার জন্য ধন্যবাদ।"
              : "আমার আবেদন বিবেচনার জন্য ধন্যবাদ। সুবিধামতো সময়ে আমাকে সাক্ষাৎকারের জন্য ডাকতে পারেন।"
            : short
              ? "Thank you for your consideration."
              : "Thank you for considering my application. I am available for an interview at your convenience."
        )
      )
      return {
        subject: subjectOf(
          bn
            ? `${position} পদে আবেদন${adReference ? ` — ${adReference}` : ""}`
            : `Application for ${position}${adReference ? ` — ${adReference}` : ""}`
        ),
        signoff: bn ? "সাদরে," : "Sincerely,",
        paragraphs,
      }
    }

    case "resignation": {
      const company = v("companyName")
      const position = v("employeePosition")
      const resignationDate = value("resignationDate")
      const lastDay = value("lastWorkingDay")
      const notice = value("noticePeriod")
      const reason = value("reason")
      const extra = value("additionalMessage")
      const effective = resignationDate
        ? formatLetterDate(resignationDate, letter.language)
        : v("resignationDate")
      const paragraphs: LetterParagraph[] = [
        para("greeting", nameOf("managerName")),
        para(
          "statement",
          ensurePeriod(
            bn
              ? `আমি ${company} প্রতিষ্ঠানের ${position} পদ থেকে পদত্যাগ করছি; কার্যকর হবে ${effective} তারিখ থেকে।`
              : short
                ? `Please accept my resignation from the position of ${position} at ${company}, effective ${effective}.`
                : `I am writing to inform you of my resignation from the position of ${position} at ${company}, effective ${effective}.`
          )
        ),
      ]
      const dates: string[] = []
      if (lastDay)
        dates.push(
          bn
            ? `আমার শেষ কর্মদিবস ${formatLetterDate(lastDay, letter.language)}।`
            : `My last working day will be ${formatLetterDate(lastDay, letter.language)}.`
        )
      if (notice)
        dates.push(
          bn
            ? `আমি ${notice} নোটিশ পিরিয়ড পূরণ করব।`
            : `I will complete a notice period of ${notice}.`
        )
      if (dates.length) paragraphs.push(para("dates", dates.join(" ")))
      if (reason) paragraphs.push(para("reason", reason))
      if (appreciative)
        paragraphs.push(
          para(
            "appreciation",
            ensurePeriod(
              bn
                ? `${company}-তে পাওয়া সুযোগ ও সহায়তার জন্য কৃতজ্ঞ।`
                : `I am grateful for the opportunities and support I have received at ${company}.`
            )
          )
        )
      if (extra) paragraphs.push(para("additional", extra))
      paragraphs.push(
        para(
          "closing",
          bn
            ? appreciative
              ? "সহায়তা ও নির্দেশনার জন্য ধন্যবাদ। দলের সফলতা কামনা করি।"
              : "পদত্যাগের আগে সবার সঙ্গে মসৃণ হস্তান্তর নিশ্চিত করার চেষ্টা করব।"
            : appreciative
              ? "Thank you for your support and guidance. I wish the team continued success."
              : short
                ? "Thank you for your support during my time here."
                : "I will do everything I can to ensure a smooth handover before my departure."
        )
      )
      return {
        subject: subjectOf(
          bn
            ? `পদ ত্যাগের বিবৃতি${position ? ` — ${position}` : ""}`
            : `Resignation${position ? ` — ${position}` : ""}`
        ),
        signoff: bn ? "সাদরে," : "Sincerely,",
        paragraphs,
      }
    }

    case "reference": {
      const candidate = v("candidateName")
      const relationship = value("relationship") || v("relationship")
      const duration = value("durationKnown")
      const strengths = value("strengths") || v("strengths")
      const skills = value("skills")
      const achievements = value("achievements")
      const extra = value("additionalContext")
      const assessment = [
        ensurePeriod(
          bn
            ? `${candidate}-এর কাজ নিয়ে আমি ইতিবাচক মূল্যায়ন দিই। ${strengths}`
            : `I have been consistently impressed by the work of ${candidate}. ${strengths}`
        ),
        skills
          ? ensurePeriod(
              bn
                ? `তার প্রাসঙ্গিক দক্ষতা: ${skills}`
                : `Their relevant skills include ${skills}`
            )
          : "",
        achievements
          ? ensurePeriod(
              bn
                ? `আমি যাচাই করতে পারি এমন অর্জন: ${achievements}`
                : `Achievements I can confirm: ${achievements}`
            )
          : "",
      ]
        .filter(Boolean)
        .join(" ")
      const paragraphs: LetterParagraph[] = [
        para("greeting", nameOf("recipientName")),
        para(
          "relationship",
          ensurePeriod(
            bn
              ? `${candidate}-এর জন্য রেফারেন্স লেটার লিখছি। আমি ${candidate}-কে ${relationship} হিসেবে চিনি${
                  duration ? ` — এই সম্পর্কের সময়কাল ${duration}` : ""
                }।`
              : `I am writing to provide a reference for ${candidate}. I have known ${candidate} as ${relationship}${duration ? ` for ${duration}` : ""}.`
          )
        ),
        para("assessment", assessment),
      ]
      if (extra) paragraphs.push(para("additional", extra))
      paragraphs.push(
        para(
          "closing",
          bn
            ? `${candidate} সম্পর্কে আরও তথ্য প্রয়োজন হলে অনুগ্রহ করে আমার সঙ্গে যোগাযোগ করুন।`
            : `Please feel free to contact me if you need any further information about ${candidate}.`
        )
      )
      const purpose = value("targetPosition")
      return {
        subject: subjectOf(
          bn
            ? `${candidate}-এর রেফারেন্স${purpose ? ` — ${purpose}` : ""}`
            : `Reference for ${candidate}${purpose ? ` — ${purpose}` : ""}`
        ),
        signoff: bn ? "সাদরে," : "Sincerely,",
        paragraphs,
      }
    }
  }
}

/** A letter with no content yet — placeholders are generated from fields. */
export function blankLetter(kind: LetterKind, language: Language): Letter {
  const letter: Letter = {
    kind,
    title: defaultLetterTitle(kind, language),
    template: "business",
    style: letterStylesFor[kind][0],
    language,
    date: todayIso(),
    fields: {},
    subject: "",
    signoff: "",
    paragraphs: [],
    sample: false,
  }
  return { ...letter, ...generateDraft(letter) }
}

export function isLetter(value: unknown): value is Letter {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const record = value as Record<string, unknown>
  if (
    !letterKinds.some((kind) => kind === record.kind) ||
    typeof record.title !== "string" ||
    !letterTemplates.some((template) => template === record.template) ||
    !letterStyles.some((style) => style === record.style) ||
    (record.language !== "en" && record.language !== "bn") ||
    typeof record.date !== "string" ||
    typeof record.subject !== "string" ||
    typeof record.signoff !== "string" ||
    typeof record.sample !== "boolean" ||
    !record.fields ||
    typeof record.fields !== "object" ||
    Array.isArray(record.fields) ||
    !Array.isArray(record.paragraphs)
  )
    return false
  const fields = record.fields as Record<string, unknown>
  if (
    !Object.entries(fields).every(
      ([key, item]) =>
        typeof item === "string" &&
        letterFieldIds.some((field) => field === key)
    )
  )
    return false
  return record.paragraphs.every((paragraph) => {
    if (!paragraph || typeof paragraph !== "object") return false
    const item = paragraph as Record<string, unknown>
    return (
      typeof item.id === "string" &&
      typeof item.text === "string" &&
      typeof item.label === "string" &&
      allowedLabels.has(item.label)
    )
  })
}

/** Repairs a stored letter so an older or hand-edited draft still opens. */
export function normalizeLetter(letter: Letter): Letter {
  const kind = letter.kind
  const style = letterStylesFor[kind].includes(letter.style)
    ? letter.style
    : letterStylesFor[kind][0]
  const fields: Letter["fields"] = {}
  for (const field of letterFields[kind]) {
    const stored = letter.fields[field]
    if (typeof stored === "string") fields[field] = stored
  }
  return { ...letter, style, fields }
}

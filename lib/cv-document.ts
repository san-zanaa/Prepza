import { translations } from "@/data/translations"
import {
  coreSections,
  cvLink,
  isCvMonth,
  orderedEducation,
  skillCategories,
  type Cv,
  type CvEntry,
  type CvOption,
  type CvSection,
} from "@/lib/cv-builder"

export type CvPart = { text: string; href?: string }
export type CvBlock = {
  kind:
    | "name"
    | "lead"
    | "contact"
    | "section"
    | "entry"
    | "detail"
    | "paragraph"
    | "bullet"
    | "sample"
  parts: CvPart[]
  photo?: string
  keepWithNext?: boolean
}

const textBlock = (
  kind: CvBlock["kind"],
  text: string,
  keepWithNext = false
): CvBlock => ({ kind, parts: [{ text }], keepWithNext })
const join = (...parts: (string | undefined)[]) =>
  parts
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" · ")
const link = (text?: string): CvPart => ({
  text: text?.trim() ?? "",
  href: text ? cvLink(text) : undefined,
})
const paragraphs = (value?: string, kind: CvBlock["kind"] = "paragraph") =>
  (value ?? "")
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => textBlock(kind, line))

function contactBlock(
  parts: CvPart[],
  kind: CvBlock["kind"] = "contact"
): CvBlock[] {
  const filled = parts.filter((part) => part.text.trim())
  return filled.length
    ? [
        {
          kind,
          parts: filled.flatMap((part, index) =>
            index ? [{ text: " · " }, part] : [part]
          ),
        },
      ]
    : []
}

function entryBlocks(title: string, details: CvBlock[]): CvBlock[] {
  return title
    ? [textBlock("entry", title, details.length > 0), ...details]
    : details
}

function metadata(value: string): CvBlock[] {
  return value ? [textBlock("detail", value)] : []
}

export function cvDocument(cv: Cv): CvBlock[] {
  const t = translations[cv.language]
  const option = (value: string | undefined) =>
    value ? (t[`cv.option.${value as CvOption}`] ?? "") : ""
  const months = new Intl.DateTimeFormat(
    cv.language === "bn" ? "bn-BD" : "en-GB",
    {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }
  )
  const month = (value?: string) =>
    value && isCvMonth(value)
      ? months.format(new Date(`${value}-01T00:00:00Z`))
      : ""
  const dateRange = (entry: CvEntry) => {
    const { start, end } = entry.fields
    return [month(start), entry.current ? t["cv.present"] : month(end)]
      .filter(Boolean)
      .join(" – ")
  }
  const blocks: CvBlock[] = []
  const { personal } = cv
  if (cv.sample) blocks.push(textBlock("sample", t["cv.sampleFlag"], true))
  if (personal.fullName?.trim() || (cv.showPhoto && cv.photo)) {
    blocks.push({
      ...textBlock("name", personal.fullName?.trim() ?? ""),
      photo: cv.showPhoto ? cv.photo : undefined,
    })
  }
  if (personal.professionalTitle?.trim())
    blocks.push(textBlock("lead", personal.professionalTitle.trim()))
  blocks.push(
    ...contactBlock([
      { text: personal.email ?? "" },
      { text: personal.phone ?? "" },
      { text: personal.location ?? "" },
    ])
  )
  for (const address of [
    personal.linkedin,
    personal.github,
    personal.website,
  ]) {
    blocks.push(...contactBlock([link(address)]))
  }

  function section(title: string, children: CvBlock[]) {
    if (children.length)
      blocks.push(textBlock("section", title, true), ...children)
  }
  section(t["cv.section.summary"], paragraphs(cv.summary))

  function entry(section: CvSection, data: CvEntry) {
    const f = data.fields
    const details = (...items: (string | undefined)[]) =>
      metadata(join(...items))
    switch (section) {
      case "education": {
        if (
          !Object.entries(f).some(
            ([key, value]) => key !== "level" && value.trim()
          )
        )
          return []
        const degree = f.degree?.trim()
        const level = option(f.level)
        const result = f.result?.trim()
        const scale = f.scale?.trim()
        return entryBlocks(degree || level, [
          ...details(f.institution, f.board, f.year),
          ...details(
            degree && degree.toLowerCase() !== level.toLowerCase() ? level : "",
            f.major
          ),
          ...details(
            result &&
              [option(f.resultType), result + (scale ? ` / ${scale}` : "")]
                .filter(Boolean)
                .join(" ")
          ),
        ])
      }
      case "projects":
        return entryBlocks(f.projectName?.trim() ?? "", [
          ...details(dateRange(data)),
          ...paragraphs(f.description),
          ...details(
            f.technologies && `${t["cv.field.technologies"]}: ${f.technologies}`
          ),
          ...contactBlock([link(f.website), link(f.github)], "detail"),
        ])
      case "experience":
        return entryBlocks(join(f.jobTitle, f.company), [
          ...details(option(f.employment), f.location, dateRange(data)),
          ...paragraphs(f.achievements, "bullet"),
        ])
      case "references":
        return entryBlocks(f.fullName?.trim() ?? "", [
          ...details(f.designation, f.organization, f.relationship),
          ...details(f.email, f.phone),
        ])
      case "volunteering":
        return entryBlocks(join(f.jobTitle, f.organization), [
          ...details(dateRange(data)),
          ...paragraphs(f.description),
        ])
      case "languages":
        return metadata(join(f.name, f.proficiency))
      default:
        return entryBlocks(f.name?.trim() ?? "", [
          ...details(f.organization, f.year),
          ...paragraphs(f.description),
          ...contactBlock([link(f.website)], "detail"),
        ])
    }
  }

  for (const key of [...coreSections, ...cv.extra]) {
    if (key === "skills") {
      const children = [...skillCategories, ""].flatMap((category) => {
        const values = cv.sections.skills
          .filter((skill) => (skill.fields.category ?? "") === category)
          .map((skill) => skill.fields.skill?.trim())
          .filter(Boolean)
          .join(", ")
        return values
          ? [
              textBlock(
                "paragraph",
                category ? `${option(category)}: ${values}` : values
              ),
            ]
          : []
      })
      section(t["cv.section.skills"], children)
    } else if (key === "references" && cv.referencesOnRequest) {
      section(t["cv.section.references"], [
        textBlock("paragraph", t["cv.availableReferences"]),
      ])
    } else {
      const entries =
        key === "education"
          ? orderedEducation(cv.sections.education, cv.manualEducation)
          : cv.sections[key]
      section(
        t[`cv.section.${key}`],
        entries.flatMap((data) => entry(key, data))
      )
    }
  }
  return blocks
}

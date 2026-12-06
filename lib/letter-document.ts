import { translations } from "@/data/translations"
import type { CvBlock } from "@/lib/cv-document"
import {
  formatLetterDate,
  type Letter,
  type LetterField,
  type LetterKind,
} from "@/lib/letters"

/**
 * Turns a letter into the shared A4 block stream used by the CV engine, so
 * letters paginate, print and export exactly like every other document.
 */

const textBlock = (
  kind: CvBlock["kind"],
  text: string,
  keepWithNext = false
): CvBlock => ({ kind, parts: [{ text }], keepWithNext })

const senderName: Record<LetterKind, LetterField> = {
  cover: "applicantName",
  "job-application": "applicantName",
  resignation: "employeeName",
  reference: "refereeName",
}

function contactBlock(parts: (string | undefined)[]): CvBlock[] {
  const filled = parts
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
  if (!filled.length) return []
  return [
    {
      kind: "contact",
      parts: filled.flatMap((text, index) =>
        index ? [{ text: " · " }, { text }] : [{ text }]
      ),
    },
  ]
}

function detailBlocks(...values: (string | undefined)[]): CvBlock[] {
  return values
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
    .map((value) => textBlock("detail", value))
}

export function letterDocument(letter: Letter): CvBlock[] {
  const t = translations[letter.language]
  const value = (field: LetterField) => letter.fields[field]?.trim() ?? ""
  const blocks: CvBlock[] = []

  if (letter.sample) blocks.push(textBlock("sample", t["letter.sampleFlag"], true))
  if (letter.kind === "reference")
    blocks.push(textBlock("sample", t["letter.disclaimer"], true))

  const sender = value(senderName[letter.kind])
  if (sender) blocks.push(textBlock("name", sender))

  const lead =
    letter.kind === "resignation"
      ? value("employeePosition")
      : letter.kind === "reference"
        ? [value("refereeDesignation"), value("refereeOrganization")]
            .filter(Boolean)
            .join(" · ")
        : ""
  if (lead) blocks.push(textBlock("lead", lead))

  const contact =
    letter.kind === "cover"
      ? contactBlock([
          value("applicantEmail"),
          value("applicantPhone"),
          value("applicantLocation"),
        ])
      : letter.kind === "job-application"
        ? contactBlock([
            value("email"),
            value("phone"),
            value("applicantAddress"),
          ])
        : letter.kind === "resignation"
          ? contactBlock([value("companyName")])
          : contactBlock([value("refereeEmail"), value("refereePhone")])
  blocks.push(...contact)

  const date = formatLetterDate(letter.date, letter.language)
  if (date) blocks.push(textBlock("paragraph", date))

  const recipient =
    letter.kind === "cover"
      ? detailBlocks(
          value("recipientName"),
          value("recipientDesignation"),
          value("companyName")
        )
      : letter.kind === "job-application"
        ? detailBlocks(
            value("recipientName"),
            value("recipientDesignation"),
            value("companyName"),
            value("companyAddress")
          )
        : letter.kind === "resignation"
          ? detailBlocks(
              value("managerName"),
              value("managerDesignation"),
              value("companyName")
            )
          : detailBlocks(
              value("recipientName"),
              value("recipientOrganization")
            )
  blocks.push(...recipient)

  const subject = letter.subject.trim()
  if (subject) blocks.push(textBlock("subject", subject, true))

  for (const paragraph of letter.paragraphs) {
    const text = paragraph.text.trim()
    if (text) blocks.push(textBlock("paragraph", text))
  }

  const signoff = letter.signoff.trim()
  if (signoff) {
    blocks.push(textBlock("signoff", signoff, true))
    const signer = value(senderName[letter.kind])
    if (signer) blocks.push(textBlock("paragraph", signer))
  }
  return blocks
}

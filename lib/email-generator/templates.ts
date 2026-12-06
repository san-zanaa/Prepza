import {
  leaveTypes,
  type Category,
  type EmailDraft,
  type EmailValues,
  type LeaveType,
  type Style,
} from "../../data/email-generator/schema.ts"
import { parseDate } from "./validation.ts"

const leaveNames: Record<LeaveType, [string, string]> = {
  personal: ["Personal leave", "ব্যক্তিগত ছুটি"],
  sick: ["Sick leave", "অসুস্থতাজনিত ছুটি"],
  emergency: ["Emergency leave", "জরুরি ছুটি"],
  casual: ["Casual leave", "নৈমিত্তিক ছুটি"],
  academic: ["Academic leave", "শিক্ষাসংক্রান্ত ছুটি"],
  other: ["Leave", "ছুটি"],
}

const requiredText = {
  organization: ["Company Name", "প্রতিষ্ঠানের নাম"],
  institution: ["Organization / Institution", "প্রতিষ্ঠানের নাম"],
  position: ["Job Position", "পদের নাম"],
  internship: ["Internship Position", "ইন্টার্নশিপের পদের নাম"],
  skills: ["Relevant Skills", "প্রাসঙ্গিক দক্ষতা"],
  leave: ["Leave Type", "ছুটির ধরন"],
  start: ["Leave Start Date", "ছুটি শুরুর তারিখ"],
  end: ["Leave End Date", "ছুটি শেষের তারিখ"],
  requested: ["Requested Date", "প্রস্তাবিত তারিখ"],
  course: ["Course Name", "কোর্সের নাম"],
  assignment: ["Assignment Title", "অ্যাসাইনমেন্টের শিরোনাম"],
  sender: ["Your Full Name", "আপনার পূর্ণ নাম"],
} as const

function cleanLine(value?: string) {
  return value?.trim().replace(/\s+/g, " ") ?? ""
}

function period(value: string, bangla: boolean) {
  return /[.!?।…]$/.test(value) ? value : value + (bangla ? "।" : ".")
}

function dateText(value: string, bangla: boolean) {
  const date = parseDate(value.trim())
  return date
    ? new Intl.DateTimeFormat(bangla ? "bn-BD" : "en-GB", {
        timeZone: "UTC",
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(date)
    : ""
}

function paragraph(...parts: string[]) {
  return parts.filter(Boolean).join(" ")
}

function heading(category: Category, values: EmailValues, bangla: boolean) {
  const recipient = cleanLine(values.recipient)
  const designation =
    category === "job" || category === "leave"
      ? cleanLine(values.designation)
      : ""
  const addressee = recipient
    ? [recipient, designation && `(${designation})`].filter(Boolean).join(" ")
    : designation
  if (addressee) return bangla ? `সম্মানিত ${addressee},` : `Dear ${addressee},`
  if (category === "job" || category === "internship")
    return bangla ? "সম্মানিত নিয়োগ কমিটি," : "Dear Hiring Team,"
  if (category === "extension")
    return bangla ? "সম্মানিত শিক্ষক," : "Dear Instructor,"
  return bangla ? "মহোদয় / মহোদয়া," : "Dear Sir or Madam,"
}

function context(values: EmailValues, style: Style) {
  const bangla = style === "banglaFormal"
  const field = (key: keyof Omit<EmailValues, "attachCv">) =>
    cleanLine(values[key])
  const placeholder = (key: keyof typeof requiredText) =>
    `[${requiredText[key][bangla ? 1 : 0]}]`
  const date = (key: keyof Omit<EmailValues, "attachCv">) =>
    dateText(field(key), bangla)
  return { values, field, placeholder, date, bangla, short: style === "short" }
}

type TemplateContext = ReturnType<typeof context>
type Message = { subject: string; paragraphs: string[] }

function job({
  values,
  field,
  placeholder,
  bangla,
  short,
}: TemplateContext): Message {
  const organization = field("organization") || placeholder("organization")
  const position = field("position") || placeholder("position")
  const reference = field("reference")
  const skills = field("skills") || placeholder("skills")
  const experience = field("experience")
  const portfolio = field("portfolio")
  const suffix = reference
    ? ` (${bangla ? "রেফারেন্স" : "Ref."} ${reference})`
    : ""
  if (bangla)
    return {
      subject: `${position} পদে আবেদন${suffix}`,
      paragraphs: [
        `${organization} প্রতিষ্ঠানে ${position} পদে বিবেচনার জন্য আমার আবেদন জানাচ্ছি।`,
        paragraph(
          period(`এই পদের জন্য আমার প্রাসঙ্গিক দক্ষতাগুলো হলো ${skills}`, true),
          experience && period(`আমার প্রাসঙ্গিক অভিজ্ঞতা: ${experience}`, true)
        ),
        paragraph(
          values.attachCv ? "পর্যালোচনার জন্য আমার জীবনবৃত্তান্ত সংযুক্ত করেছি।" : "",
          portfolio && `আমার কাজ বা পেশাগত প্রোফাইল দেখতে পারেন: ${portfolio}`
        ),
        "আমার আবেদন বিবেচনার জন্য ধন্যবাদ। পদের দায়িত্বে কীভাবে অবদান রাখতে পারি, তা নিয়ে আলোচনার সুযোগ পেলে আনন্দিত হব।",
      ],
    }
  return {
    subject: `Application for ${position}${suffix}`,
    paragraphs: [
      short
        ? `I'd like to apply for the ${position} role at ${organization}.`
        : `I am writing to apply for the ${position} role at ${organization}. I would welcome the opportunity to discuss how my skills could support your team.`,
      paragraph(
        period(`My relevant skills include ${skills}`, false),
        experience && period(`Relevant experience: ${experience}`, false)
      ),
      paragraph(
        values.attachCv ? "I have attached my CV for your review." : "",
        portfolio &&
          `You can view my work or professional profile here: ${portfolio}`
      ),
      short
        ? "Thank you for considering my application."
        : "Thank you for your time and consideration. I would be glad to discuss my application at your convenience.",
    ],
  }
}

function internship({
  field,
  placeholder,
  date,
  bangla,
  short,
}: TemplateContext): Message {
  const organization = field("organization") || placeholder("organization")
  const position = field("position") || placeholder("internship")
  const skills = field("skills") || placeholder("skills")
  const institution = field("institution")
  const department = field("department")
  const level = field("academicLevel")
  const duration = field("duration")
  const available = date("available")
  if (bangla)
    return {
      subject: `ইন্টার্নশিপের আবেদন (${position})`,
      paragraphs: [
        `${organization} প্রতিষ্ঠানে ইন্টার্নশিপের জন্য আবেদন জানাচ্ছি। আমার আগ্রহের পদ: ${position}।`,
        paragraph(
          institution && period(`আমার শিক্ষাপ্রতিষ্ঠান: ${institution}`, true),
          department && period(`বিষয় বা বিভাগ: ${department}`, true),
          level && period(`বর্তমান শিক্ষার স্তর: ${level}`, true)
        ),
        period(`আমার প্রাসঙ্গিক দক্ষতা: ${skills}`, true) +
          " এই দক্ষতাগুলো বাস্তব কাজে প্রয়োগ করতে এবং দলের কাজের পদ্ধতি শিখতে আগ্রহী।",
        paragraph(
          available && `${available} থেকে যোগ দিতে পারব।`,
          duration &&
            period(`ইন্টার্নশিপের জন্য আমার পছন্দের মেয়াদ: ${duration}`, true)
        ),
        "আমার আবেদন বিবেচনার জন্য ধন্যবাদ। প্রয়োজনে অতিরিক্ত তথ্য দিতে পারব।",
      ],
    }
  return {
    subject: `Internship application for ${position}`,
    paragraphs: [
      short
        ? `I'd like to apply for the internship opportunity at ${organization} (${position}).`
        : `I am writing to apply for the internship opportunity at ${organization} listed as “${position}”.`,
      paragraph(
        institution && period(`My institution is ${institution}`, false),
        department &&
          period(`My department or subject is ${department}`, false),
        level && period(`My current academic level is ${level}`, false)
      ),
      paragraph(
        period(`My relevant skills include ${skills}`, false),
        short
          ? "I hope to apply them in practical work."
          : "I would welcome the chance to apply these skills on real projects and learn how your team approaches its work."
      ),
      paragraph(
        available && `I am available to start on ${available}.`,
        duration &&
          period(`My preferred internship duration is ${duration}`, false)
      ),
      short
        ? "Thank you for considering my application."
        : "Thank you for considering my application. I would be happy to provide further information if needed.",
    ],
  }
}

function leave({
  field,
  placeholder,
  date,
  bangla,
  short,
}: TemplateContext): Message {
  const selection = leaveTypes.find((type) => type === field("leaveType"))
  const type = selection
    ? leaveNames[selection][bangla ? 1 : 0]
    : placeholder("leave")
  const organization = field("organization") || placeholder("institution")
  const start = date("start") || placeholder("start")
  const end = date("end") || placeholder("end")
  const reason = field("reason")
  const dateRange = start === end ? start : `${start} – ${end}`
  if (bangla)
    return {
      subject: `${type}র আবেদন (${dateRange})`,
      paragraphs: [
        `${organization} কর্তৃপক্ষের কাছে ${start === end ? `${start} তারিখে` : `${start} থেকে ${end} পর্যন্ত`} ${type} মঞ্জুরের অনুরোধ জানাচ্ছি।`,
        reason ? period(`ছুটির কারণ: ${reason}`, true) : "",
        "অনুগ্রহ করে আমার আবেদনটি বিবেচনা করবেন। প্রয়োজনে আরও তথ্য দিতে পারব।",
      ],
    }
  const dates = start === end ? `on ${start}` : `from ${start} through ${end}`
  return {
    subject: `${type} request (${dateRange})`,
    paragraphs: [
      short
        ? `Please approve my request to ${organization} for ${type.toLowerCase()} ${dates}.`
        : `I am writing to request approval from ${organization} for ${type.toLowerCase()} ${dates}.`,
      reason ? period(`Reason for the request: ${reason}`, false) : "",
      short
        ? "Thank you."
        : "I would appreciate your consideration and would be happy to provide any additional information needed to review my request.",
    ],
  }
}

function extension({
  field,
  placeholder,
  date,
  bangla,
  short,
}: TemplateContext): Message {
  const course = field("course") || placeholder("course")
  const code = field("courseCode")
  const courseLabel = code ? `${course} (${code})` : course
  const assignment = field("assignment") || placeholder("assignment")
  const requested = date("requested") || placeholder("requested")
  const original = date("original")
  const reason = field("reason")
  if (bangla)
    return {
      subject: `${assignment} জমা দেওয়ার সময় বাড়ানোর আবেদন`,
      paragraphs: [
        `${courseLabel} কোর্সের “${assignment}” অ্যাসাইনমেন্টটি ${requested} তারিখের মধ্যে জমা দেওয়ার অনুমতি চাচ্ছি।`,
        paragraph(
          original && `অ্যাসাইনমেন্টটির নির্ধারিত জমার তারিখ ${original}।`,
          reason && period(`সময় বাড়ানোর অনুরোধের কারণ: ${reason}`, true)
        ),
        "নির্ধারিত সময়সীমার গুরুত্ব বুঝতে পারছি। আমার অনুরোধটি বিবেচনা করলে কৃতজ্ঞ থাকব।",
      ],
    }
  return {
    subject: `Extension request for ${assignment}`,
    paragraphs: [
      short
        ? `May I submit “${assignment}” for ${courseLabel} by ${requested}?`
        : `I am writing to request an extension for “${assignment}” in ${courseLabel}. May I submit it by ${requested}?`,
      paragraph(
        original && `The original deadline was ${original}.`,
        reason && period(`Reason for the request: ${reason}`, false)
      ),
      short
        ? "Thank you for considering my request."
        : "I understand the importance of the deadline and appreciate your consideration.",
    ],
  }
}

const templates: Record<Category, (data: TemplateContext) => Message> = {
  job,
  internship,
  leave,
  extension,
}

export function generateEmail(
  category: Category,
  style: Style,
  values: EmailValues
): EmailDraft {
  const data = context(values, style)
  const { bangla, short } = data
  const message = templates[category](data)
  const closing = bangla ? "বিনীত," : short ? "Best regards," : "Kind regards,"
  const body = [
    heading(category, values, bangla),
    ...message.paragraphs.slice(0, -1),
    values.additional?.trim(),
    message.paragraphs.at(-1),
    `${closing}\n${data.field("sender") || data.placeholder("sender")}`,
  ]
    .filter(Boolean)
    .join("\n\n")
  return { subject: message.subject, body }
}

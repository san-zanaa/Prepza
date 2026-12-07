import type { Language } from "@/types"

type Pair = { en: string; bn: string }
type Field = { id: string; label: Pair; multiline?: boolean; type?: "date" }
export type DocumentKind = "complaint" | "thanks" | "recommendation" | "declaration"
type Config = { fields: Field[]; categories: Pair[]; styles?: Pair[] }

const field = (id: string, en: string, bn: string, multiline = false, type?: "date"): Field => ({ id, label: { en, bn }, multiline, type })
const pair = (en: string, bn: string): Pair => ({ en, bn })
const sender = field("sender", "Sender name", "প্রেরকের নাম")
const address = field("address", "Sender address", "প্রেরকের ঠিকানা")
const recipient = field("recipient", "Recipient name or designation", "প্রাপকের নাম বা পদবি")
const organization = field("organization", "Organization", "প্রতিষ্ঠান")
const subject = field("subject", "Subject", "বিষয়")
const additional = field("additional", "Additional information", "অতিরিক্ত তথ্য", true)
export const configs: Record<DocumentKind, Config> = {
  complaint: {
    fields: [sender, address, recipient, organization, subject, field("date", "Complaint date", "অভিযোগের তারিখ", false, "date"), field("incident", "Incident date (optional)", "ঘটনার তারিখ (ঐচ্ছিক)", false, "date"), field("details", "Complaint description", "অভিযোগের বিবরণ", true), field("resolution", "Expected resolution", "প্রত্যাশিত সমাধান", true), field("reference", "Reference or order number (optional)", "রেফারেন্স বা অর্ডার নম্বর (ঐচ্ছিক)")],
    categories: [pair("Product or service", "পণ্য বা সেবা"), pair("Customer service", "গ্রাহক সেবা"), pair("Workplace", "কর্মক্ষেত্র"), pair("Educational institution", "শিক্ষাপ্রতিষ্ঠান"), pair("Internet or telecom", "ইন্টারনেট বা টেলিকম"), pair("Delivery or shipping", "ডেলিভারি"), pair("Banking service", "ব্যাংকিং সেবা"), pair("General", "সাধারণ")],
    styles: [pair("Formal and professional", "আনুষ্ঠানিক ও পেশাদার"), pair("Polite and respectful", "বিনীত ও শ্রদ্ধাপূর্ণ"), pair("Firm and direct", "দৃঢ় ও সরাসরি"), pair("Short and concise", "সংক্ষিপ্ত")],
  },
  thanks: {
    fields: [sender, recipient, field("designation", "Recipient designation (optional)", "প্রাপকের পদবি (ঐচ্ছিক)"), organization, field("reason", "Reason for thanks", "ধন্যবাদের কারণ", true), field("details", "Personal message", "ব্যক্তিগত বার্তা", true)],
    categories: [pair("Job interview", "চাকরির সাক্ষাৎকার"), pair("Internship", "ইন্টার্নশিপ"), pair("Teacher", "শিক্ষক"), pair("Mentor", "পরামর্শদাতা"), pair("Employer", "নিয়োগকর্তা"), pair("Recommendation", "সুপারিশ"), pair("Gift", "উপহার"), pair("Professional support", "পেশাগত সহায়তা"), pair("General appreciation", "সাধারণ কৃতজ্ঞতা")],
    styles: [pair("Formal", "আনুষ্ঠানিক"), pair("Warm and friendly", "আন্তরিক"), pair("Professional", "পেশাদার"), pair("Short and simple", "সংক্ষিপ্ত")],
  },
  recommendation: {
    fields: [field("sender", "Recommender name", "সুপারিশকারীর নাম"), field("designation", "Recommender designation", "সুপারিশকারীর পদবি"), organization, field("candidate", "Candidate name", "প্রার্থীর নাম"), field("relationship", "Relationship with candidate", "প্রার্থীর সঙ্গে সম্পর্ক"), field("duration", "How long have you known the candidate?", "কত দিন ধরে পরিচিত?"), field("skills", "Skills and strengths", "দক্ষতা ও যোগ্যতা", true), field("achievements", "Relevant achievements", "প্রাসঙ্গিক অর্জন", true), field("purpose", "Purpose of recommendation", "সুপারিশের উদ্দেশ্য"), additional],
    categories: [pair("Academic", "একাডেমিক"), pair("Job", "চাকরি"), pair("Internship", "ইন্টার্নশিপ"), pair("Scholarship", "বৃত্তি"), pair("University admission", "বিশ্ববিদ্যালয়ে ভর্তি"), pair("Employee", "কর্মচারী"), pair("Character reference", "চারিত্রিক সুপারিশ"), pair("General professional", "সাধারণ পেশাগত")],
  },
  declaration: {
    fields: [field("sender", "Declarant full name", "ঘোষণাকারীর পূর্ণ নাম"), field("parent", "Father’s or mother’s name (optional)", "পিতা বা মাতার নাম (ঐচ্ছিক)"), address, organization, subject, field("details", "Declaration details", "ঘোষণার বিবরণ", true), field("date", "Date", "তারিখ", false, "date"), field("place", "Place", "স্থান"), field("signature", "Signature name", "স্বাক্ষরের নাম")],
    categories: [pair("Personal", "ব্যক্তিগত"), pair("Academic", "একাডেমিক"), pair("Employment", "কর্মসংস্থান"), pair("Address", "ঠিকানা"), pair("Document authenticity", "নথির সত্যতা"), pair("Financial information", "আর্থিক তথ্য"), pair("General", "সাধারণ")],
  },
}

export function generateDocument(kind: DocumentKind, fields: Record<string, string>, category: number, style: number, language: Language) {
  const config = configs[kind]
  const bn = language === "bn"
  const get = (id: string) => fields[id]?.trim() || `[${config.fields.find((item) => item.id === id)?.label[language] ?? id}]`
  const optional = (id: string) => fields[id]?.trim() ?? ""
  const title = config.categories[category]?.[language] ?? config.categories[0][language]
  const greeting = bn ? `প্রিয় ${get("recipient")},` : `Dear ${get("recipient")},`
  const closing = bn ? "বিনীত," : "Sincerely,"
  let subjectText = optional("subject") || title
  let paragraphs: string[]
  if (kind === "complaint") {
    const incident = optional("incident")
    const ref = optional("reference")
    const introductions = bn
      ? ["আমি নিম্নোক্ত বিষয়ে অভিযোগ জানাচ্ছি।", "বিনীতভাবে নিম্নোক্ত সমস্যাটি জানাচ্ছি।", "আমি নিম্নোক্ত সমস্যার সমাধান চাই।", "নিম্নোক্ত বিষয়ে অভিযোগ জানাচ্ছি।"]
      : ["I am writing to raise the following concern.", "I would like to bring the following concern to your attention.", "I request a resolution to the following issue.", "I am writing about the following issue."]
    paragraphs = [get("sender"), get("address"), optional("date"), get("recipient"), get("organization"), greeting,
      introductions[style] ?? introductions[0], get("details"),
      incident ? `${bn ? "ঘটনার তারিখ" : "Incident date"}: ${incident}` : "",
      ref ? `${bn ? "রেফারেন্স" : "Reference"}: ${ref}` : "",
      `${bn ? "প্রত্যাশিত সমাধান" : "Requested resolution"}: ${get("resolution")}`,
      bn ? "বিষয়টি বিবেচনার জন্য ধন্যবাদ।" : "Thank you for considering this matter.", closing, get("sender")]
  } else if (kind === "thanks") {
    const intros = bn
      ? ["আপনাকে আন্তরিক ধন্যবাদ জানাচ্ছি।", "আপনাকে অনেক ধন্যবাদ।", "আপনার সহায়তার জন্য কৃতজ্ঞতা জানাচ্ছি।", "আপনাকে ধন্যবাদ।"]
      : ["I would like to express my sincere thanks.", "Thank you so much.", "I appreciate your support and would like to thank you.", "Thank you."]
    paragraphs = [greeting, intros[style] ?? intros[0], get("reason"), optional("details"), closing, get("sender")]
  } else if (kind === "recommendation") {
    subjectText = bn ? `সুপারিশপত্র — ${get("candidate")}` : `Recommendation for ${get("candidate")}`
    paragraphs = [
      bn ? "যাঁর প্রযোজ্য," : "To whom it may concern,",
      bn ? `${get("purpose")} উদ্দেশ্যে ${get("candidate")}-এর বিষয়ে এই খসড়া লিখছি।` : `I am writing about ${get("candidate")} for ${get("purpose")}.`,
      bn ? `সম্পর্ক: ${get("relationship")}। পরিচয়ের সময়কাল: ${get("duration")}।` : `Relationship: ${get("relationship")}. Duration: ${get("duration")}.`,
      `${bn ? "দক্ষতা ও যোগ্যতা" : "Skills and strengths"}: ${get("skills")}`,
      `${bn ? "অর্জন" : "Achievements"}: ${get("achievements")}`,
      optional("additional"), bn ? "[সুপারিশকারীর অনুমোদিত সুপারিশ লিখুন]" : "[Add endorsement approved by the recommender]", closing, get("sender"), get("designation"), get("organization")]
  } else {
    paragraphs = [
      bn ? `আমি ${get("sender")}, ঠিকানা ${get("address")}, নিম্নোক্ত ঘোষণা করছি।` : `I, ${get("sender")}, of ${get("address")}, make the following declaration.`,
      optional("parent"), optional("organization"), get("details"),
      `${bn ? "তারিখ" : "Date"}: ${get("date")}`, `${bn ? "স্থান" : "Place"}: ${get("place")}`,
      `${bn ? "স্বাক্ষর" : "Signature"}: ____________________`, get("signature")]
  }
  return { subject: subjectText, paragraphs: paragraphs.filter(Boolean) }
}

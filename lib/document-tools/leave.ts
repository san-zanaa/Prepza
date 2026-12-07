import { formatLetterDate, isIsoDate } from "@/lib/letters"
import type { Language } from "@/types"

export type LeaveApplication = {
  applicant: string
  designation: string
  institution: string
  recipient: string
  start: string
  end: string
  reason: string
  additional: string
  concise: boolean
}

export function leaveDuration(start: string, end: string): number | null {
  if (!isIsoDate(start) || !isIsoDate(end)) return null
  const days = (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000
  return days >= 0 ? days + 1 : null
}

export function generateLeaveApplication(input: LeaveApplication, language: Language) {
  const bn = language === "bn"
  const value = (text: string, en: string, bengali: string) =>
    text.trim() || `[${bn ? bengali : en}]`
  const start = isIsoDate(input.start) ? formatLetterDate(input.start, language) : value("", "Start date", "শুরুর তারিখ")
  const end = isIsoDate(input.end) ? formatLetterDate(input.end, language) : value("", "End date", "শেষের তারিখ")
  const recipient = value(input.recipient, "Recipient", "প্রাপক")
  const institution = value(input.institution, "Institution or company", "প্রতিষ্ঠান")
  const applicant = value(input.applicant, "Applicant name", "আবেদনকারীর নাম")
  const designation = value(input.designation, "Designation or class", "পদবি বা শ্রেণি")
  const reason = value(input.reason, "Reason for leave", "ছুটির কারণ")
  const duration = leaveDuration(input.start, input.end)
  const count = duration === null ? value("", "Number of days", "দিনের সংখ্যা") : new Intl.NumberFormat(bn ? "bn-BD" : "en").format(duration)
  const subject = bn ? "ছুটির আবেদন" : "Application for leave"
  const paragraphs = bn
    ? [
        `বরাবর\n${recipient}\n${institution}`,
        "মহোদয়/মহোদয়া,",
        `আমি ${start} থেকে ${end} পর্যন্ত ${count} দিনের ছুটির জন্য আবেদন করছি। ছুটির কারণ: ${reason}`,
        input.additional.trim(),
        input.concise ? "আমার আবেদনটি বিবেচনার জন্য ধন্যবাদ।" : "অনুগ্রহ করে আমার ছুটির আবেদনটি বিবেচনা করবেন। আপনার সময় ও বিবেচনার জন্য ধন্যবাদ।",
        `বিনীত,\n${applicant}\n${designation}`,
      ]
    : [
        `To\n${recipient}\n${institution}`,
        "Dear Sir or Madam,",
        `I am requesting leave from ${start} to ${end} for ${count} days. Reason for leave: ${reason}`,
        input.additional.trim(),
        input.concise ? "Thank you for considering my request." : "I would be grateful if you would consider my request. Thank you for your time and consideration.",
        `Sincerely,\n${applicant}\n${designation}`,
      ]
  return { subject, paragraphs: paragraphs.filter(Boolean) }
}

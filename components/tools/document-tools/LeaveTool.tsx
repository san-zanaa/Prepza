"use client"

import { useMemo, useRef, useState } from "react"
import Link from "next/link"
import { DocumentPreview, type DocumentPreviewHandle, type PreviewStatus } from "@/components/tools/cv-builder/DocumentPreview"
import { LetterEditor } from "@/components/tools/letters/LetterEditor"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePreferences } from "@/contexts/PreferencesContext"
import { copyText } from "@/lib/email-generator/delivery"
import { generateLeaveApplication, leaveDuration, type LeaveApplication } from "@/lib/document-tools/leave"
import { blankLetter, type Letter } from "@/lib/letters"
import { letterDocument } from "@/lib/letter-document"

const labels = {
  en: {
    title: "Leave Application Maker", back: "Document tools", type: "Application type",
    applicant: "Applicant name", designation: "Designation, class, or department",
    institution: "Institution or company", recipient: "Recipient name or designation",
    start: "Leave start date", end: "Leave end date", reason: "Reason for leave",
    additional: "Additional information", style: "Writing style", formal: "Formal", concise: "Concise",
    days: "Number of days", invalid: "The end date must be on or after the start date.",
    generate: "Generate application", replace: "Replace the current edited application?",
    copy: "Copy application", copied: "Copied to clipboard.", copyError: "Clipboard unavailable.",
    empty: "Enter details and generate an application.", export: "Print or save as PDF",
    privacy: "Your application stays in this browser tab.", hint: "In the print dialog, choose Save as PDF.",
    types: ["School", "College", "University", "Office", "Sick", "Emergency", "Personal", "Casual"],
  },
  bn: {
    title: "ছুটির আবেদনপত্র তৈরি", back: "ডকুমেন্ট টুলস", type: "আবেদনের ধরন",
    applicant: "আবেদনকারীর নাম", designation: "পদবি, শ্রেণি বা বিভাগ",
    institution: "প্রতিষ্ঠান বা কোম্পানি", recipient: "প্রাপকের নাম বা পদবি",
    start: "ছুটির শুরুর তারিখ", end: "ছুটির শেষ তারিখ", reason: "ছুটির কারণ",
    additional: "অতিরিক্ত তথ্য", style: "লেখার ধরন", formal: "আনুষ্ঠানিক", concise: "সংক্ষিপ্ত",
    days: "দিনের সংখ্যা", invalid: "শেষের তারিখ শুরুর তারিখের আগে হতে পারবে না।",
    generate: "আবেদন তৈরি করুন", replace: "সম্পাদিত আবেদনটি প্রতিস্থাপন করবেন?",
    copy: "আবেদন কপি করুন", copied: "ক্লিপবোর্ডে কপি হয়েছে।", copyError: "ক্লিপবোর্ড ব্যবহার করা যাচ্ছে না।",
    empty: "তথ্য দিয়ে আবেদন তৈরি করুন।", export: "প্রিন্ট বা PDF হিসেবে সংরক্ষণ",
    privacy: "আবেদনটি এই ব্রাউজার ট্যাবেই থাকে।", hint: "প্রিন্ট ডায়ালগে Save as PDF বেছে নিন।",
    types: ["স্কুল", "কলেজ", "বিশ্ববিদ্যালয়", "অফিস", "অসুস্থতা", "জরুরি", "ব্যক্তিগত", "নৈমিত্তিক"],
  },
}

const initial: LeaveApplication = { applicant: "", designation: "", institution: "", recipient: "", start: "", end: "", reason: "", additional: "", concise: false }

export function LeaveTool() {
  const { language } = usePreferences()
  const text = labels[language]
  const [input, setInput] = useState(initial)
  const [kind, setKind] = useState(0)
  const [letter, setLetter] = useState<Letter | null>(null)
  const [notice, setNotice] = useState("")
  const [status, setStatus] = useState<PreviewStatus>("empty")
  const preview = useRef<DocumentPreviewHandle>(null)
  const days = leaveDuration(input.start, input.end)
  const invalid = Boolean(input.start && input.end && days === null)

  const doc = useMemo(() => {
    if (!letter) return null
    return {
      blocks: letterDocument(letter), paperClass: `cv-paper-letter-${letter.template} cv-letter`,
      language: letter.language, pageNumbers: false, filename: "leave-application",
    }
  }, [letter])

  function generate() {
    if (invalid || (letter && !window.confirm(text.replace))) return
    const draft = generateLeaveApplication(input, language)
    setLetter({
      ...blankLetter("cover", language),
      title: text.title,
      subject: `${text.types[kind]} — ${draft.subject}`,
      signoff: "",
      paragraphs: draft.paragraphs.map((paragraph) => ({ id: crypto.randomUUID(), label: "letter.para.custom", text: paragraph })),
    })
    setNotice("")
  }

  function update(changes: Partial<Letter>) {
    setLetter((current) => current ? { ...current, ...changes } : current)
  }

  const fields = ["applicant", "designation", "institution", "recipient", "start", "end", "reason", "additional"] as const
  return <div className="space-y-5">
    <Link href="/" className="text-sm text-brand">{language === "bn" ? "হোম" : "Home"}</Link>
    <header><h1 className="text-2xl font-semibold">{text.title}</h1><p className="mt-1 text-sm text-muted-foreground">{text.privacy}</p></header>
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <div className="space-y-4">
        <section className="space-y-4 rounded-xl border border-border bg-surface p-4">
          <label className="block space-y-1 text-sm">{text.type}
            <select className="h-11 w-full rounded-lg border border-border bg-background px-3" value={kind} onChange={(event) => setKind(Number(event.target.value))}>
              {text.types.map((type, index) => <option value={index} key={index}>{type}</option>)}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((field) => <label key={field} className="space-y-1 text-sm">
              <span className="block">{text[field]}</span>
              <Input type={field === "start" || field === "end" ? "date" : "text"} value={input[field]}
                onChange={(event) => setInput((current) => ({ ...current, [field]: event.target.value }))} />
            </label>)}
          </div>
          <p className="text-sm">{text.days} · {days === null ? "—" : new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en").format(days)}</p>
          {invalid && <p role="alert" className="text-sm text-destructive">{text.invalid}</p>}
          <label className="block space-y-1 text-sm">{text.style}
            <select className="h-11 w-full rounded-lg border border-border bg-background px-3" value={input.concise ? "concise" : "formal"}
              onChange={(event) => setInput((current) => ({ ...current, concise: event.target.value === "concise" }))}>
              <option value="formal">{text.formal}</option><option value="concise">{text.concise}</option>
            </select>
          </label>
          <Button type="button" disabled={invalid} onClick={generate}>{text.generate}</Button>
        </section>
        {letter && <LetterEditor letter={letter} update={update} regenerate={generate} hideDetails />}
      </div>
      <div className="space-y-3">
        {doc ? <DocumentPreview doc={doc} handle={preview} onStatus={setStatus} emptyText={text.empty} /> :
          <p className="rounded-xl border border-dashed border-border bg-surface p-8 text-sm text-muted-foreground">{text.empty}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={!letter} onClick={async () => {
            if (!letter) return
            try {
              await copyText([letter.subject, ...letter.paragraphs.map((paragraph) => paragraph.text)].filter(Boolean).join("\n\n"))
              setNotice(text.copied)
            } catch { setNotice(text.copyError) }
          }}>{text.copy}</Button>
          <Button type="button" disabled={status !== "ready"} onClick={() => preview.current?.print()}>{text.export}</Button>
        </div>
        <p className="text-xs text-muted-foreground">{text.hint}</p>
        {notice && <p role="status" className="text-sm">{notice}</p>}
      </div>
    </div>
  </div>
}

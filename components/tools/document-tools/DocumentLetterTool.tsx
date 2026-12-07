"use client"

import Link from "next/link"
import { useMemo, useRef, useState } from "react"
import { DocumentPreview, type DocumentPreviewHandle, type PreviewStatus } from "@/components/tools/cv-builder/DocumentPreview"
import { LetterEditor } from "@/components/tools/letters/LetterEditor"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePreferences } from "@/contexts/PreferencesContext"
import { documentTools } from "@/data/document-tools"
import { copyText } from "@/lib/email-generator/delivery"
import { configs, generateDocument, type DocumentKind } from "@/lib/document-tools/templates"
import { blankLetter, type Letter } from "@/lib/letters"
import { letterDocument } from "@/lib/letter-document"

const ids: Record<DocumentKind, string> = {
  complaint: "complaint-letter-maker", thanks: "thank-you-letter-maker",
  recommendation: "recommendation-letter-template", declaration: "declaration-letter-maker",
}
const copy = {
  en: { back: "Document tools", category: "Category", style: "Writing style", generate: "Generate letter", replace: "Replace the current edited letter?", empty: "Enter your details and generate a letter.", copy: "Copy letter", copied: "Copied to clipboard.", failed: "Clipboard access failed.", export: "Print or save as PDF", hint: "Choose Save as PDF in the print dialog.", privacy: "Your document stays in this browser tab.", recommendation: "The recommender must review and approve the final letter before it is used.", declaration: "Check the applicable institutional or legal requirements before submitting." },
  bn: { back: "ডকুমেন্ট টুলস", category: "ধরন", style: "লেখার ধরন", generate: "চিঠি তৈরি করুন", replace: "সম্পাদিত চিঠিটি প্রতিস্থাপন করবেন?", empty: "তথ্য দিয়ে চিঠি তৈরি করুন।", copy: "চিঠি কপি করুন", copied: "ক্লিপবোর্ডে কপি হয়েছে।", failed: "ক্লিপবোর্ড ব্যবহার করা যায়নি।", export: "প্রিন্ট বা PDF সংরক্ষণ", hint: "প্রিন্ট ডায়ালগে Save as PDF বেছে নিন।", privacy: "নথিটি এই ব্রাউজার ট্যাবেই থাকে।", recommendation: "ব্যবহারের আগে সুপারিশকারীকে চিঠিটি পর্যালোচনা ও অনুমোদন করতে হবে।", declaration: "জমা দেওয়ার আগে প্রযোজ্য প্রতিষ্ঠানের বা আইনগত প্রয়োজন যাচাই করুন।" },
}

export function DocumentLetterTool({ kind }: { kind: DocumentKind }) {
  const { language } = usePreferences()
  const t = copy[language]
  const config = configs[kind]
  const tool = documentTools.find((item) => item.id === ids[kind])!
  const [fields, setFields] = useState<Record<string, string>>({})
  const [category, setCategory] = useState(0)
  const [style, setStyle] = useState(0)
  const [letter, setLetter] = useState<Letter | null>(null)
  const [notice, setNotice] = useState("")
  const [status, setStatus] = useState<PreviewStatus>("empty")
  const preview = useRef<DocumentPreviewHandle>(null)
  const doc = useMemo(() => letter ? {
    blocks: letterDocument(letter), paperClass: `cv-paper-letter-${letter.template} cv-letter`,
    language: letter.language, pageNumbers: false, filename: ids[kind],
  } : null, [letter, kind])

  function generate() {
    if (letter && !window.confirm(t.replace)) return
    const draft = generateDocument(kind, fields, category, style, language)
    setLetter({
      ...blankLetter("cover", language), title: tool.name[language], subject: draft.subject, signoff: "",
      paragraphs: draft.paragraphs.map((paragraph) => ({ id: crypto.randomUUID(), label: "letter.para.custom", text: paragraph })),
    })
    setNotice("")
  }
  function update(changes: Partial<Letter>) {
    setLetter((current) => current ? { ...current, ...changes } : current)
  }

  return <div className="space-y-5">
    <Link href="/document-tools" className="text-sm text-brand">{t.back}</Link>
    <header>
      <h1 className="text-2xl font-semibold">{tool.name[language]}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{tool.description[language]}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t.privacy}</p>
      {(kind === "recommendation" || kind === "declaration") && <p className="mt-3 rounded-lg border border-border bg-accent p-3 text-sm">{t[kind]}</p>}
    </header>
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <div className="space-y-4">
        <section className="space-y-4 rounded-xl border border-border bg-surface p-4">
          <label className="block space-y-1 text-sm">{t.category}
            <select className="h-11 w-full rounded-lg border border-border bg-background px-3" value={category} onChange={(event) => setCategory(Number(event.target.value))}>
              {config.categories.map((item, index) => <option value={index} key={index}>{item[language]}</option>)}
            </select>
          </label>
          {config.styles && <label className="block space-y-1 text-sm">{t.style}
            <select className="h-11 w-full rounded-lg border border-border bg-background px-3" value={style} onChange={(event) => setStyle(Number(event.target.value))}>
              {config.styles.map((item, index) => <option value={index} key={index}>{item[language]}</option>)}
            </select>
          </label>}
          <div className="grid gap-3 sm:grid-cols-2">
            {config.fields.map((field) => <label key={field.id} className="min-w-0 space-y-1 text-sm">
              <span className="block">{field.label[language]}</span>
              {field.multiline
                ? <textarea rows={3} className="w-full rounded-lg border border-border bg-background p-3 focus-visible:outline-2 focus-visible:outline-primary" value={fields[field.id] ?? ""} onChange={(event) => setFields((current) => ({ ...current, [field.id]: event.target.value }))} />
                : <Input type={field.type ?? "text"} value={fields[field.id] ?? ""} onChange={(event) => setFields((current) => ({ ...current, [field.id]: event.target.value }))} />}
            </label>)}
          </div>
          <Button type="button" onClick={generate}>{t.generate}</Button>
        </section>
        {letter && <LetterEditor letter={letter} update={update} regenerate={generate} hideDetails />}
      </div>
      <div className="space-y-3">
        {doc ? <DocumentPreview doc={doc} handle={preview} onStatus={setStatus} emptyText={t.empty} /> : <p className="rounded-xl border border-dashed border-border bg-surface p-8 text-sm text-muted-foreground">{t.empty}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={!letter} onClick={async () => {
            if (!letter) return
            try {
              await copyText([letter.subject, ...letter.paragraphs.map((paragraph) => paragraph.text), letter.signoff].filter(Boolean).join("\n\n"))
              setNotice(t.copied)
            } catch { setNotice(t.failed) }
          }}>{t.copy}</Button>
          <Button type="button" disabled={status !== "ready"} onClick={() => preview.current?.print()}>{t.export}</Button>
        </div>
        <p className="text-xs text-muted-foreground">{t.hint}</p>
        {notice && <p role="status" className="text-sm">{notice}</p>}
      </div>
    </div>
  </div>
}

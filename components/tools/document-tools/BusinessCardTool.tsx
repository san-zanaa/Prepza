"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { PDFDocument } from "pdf-lib"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePreferences } from "@/contexts/PreferencesContext"
import { canvasToBlob, createCanvas, get2dContext } from "@/lib/image-processing"
import { downloadBlob } from "@/lib/photo-maker"

const labels = {
  en: { back: "Document tools", title: "Business Card Maker", privacy: "Card details and images stay in this browser tab.", name: "Full name", job: "Job title", company: "Company", phone: "Phone", email: "Email", website: "Website", address: "Office address", tagline: "Tagline", logo: "Logo", photo: "Profile photo", template: "Template", orientation: "Orientation", horizontal: "Horizontal", vertical: "Vertical", background: "Background color", foreground: "Text color", front: "Front", reverse: "Back", png: "Download PNG", pdf: "Download PDF", working: "Preparing…", invalid: "Choose a JPG, PNG, or WebP image under 5 MB.", error: "The card could not be generated. Check the image and try again.", width: "Width (mm)", height: "Height (mm)", sizeError: "Enter dimensions between 30 and 120 mm.", templates: ["Modern professional", "Minimal corporate", "Elegant business", "Creative personal"] },
  bn: { back: "ডকুমেন্ট টুলস", title: "বিজনেস কার্ড তৈরি", privacy: "কার্ডের তথ্য ও ছবি এই ব্রাউজার ট্যাবেই থাকে।", name: "পূর্ণ নাম", job: "পদবি", company: "প্রতিষ্ঠান", phone: "ফোন", email: "ইমেইল", website: "ওয়েবসাইট", address: "অফিসের ঠিকানা", tagline: "ট্যাগলাইন", logo: "লোগো", photo: "প্রোফাইল ছবি", template: "টেমপ্লেট", orientation: "দিক", horizontal: "আড়াআড়ি", vertical: "খাড়া", background: "পটভূমির রং", foreground: "লেখার রং", front: "সামনে", reverse: "পেছনে", png: "PNG ডাউনলোড", pdf: "PDF ডাউনলোড", working: "তৈরি হচ্ছে…", invalid: "৫ MB-এর ছোট JPG, PNG বা WebP ছবি বেছে নিন।", error: "কার্ড তৈরি করা যায়নি। ছবি পরীক্ষা করে আবার চেষ্টা করুন।", width: "প্রস্থ (মিমি)", height: "উচ্চতা (মিমি)", sizeError: "৩০ থেকে ১২০ মিমির মধ্যে মাপ দিন।", templates: ["আধুনিক পেশাদার", "মিনিমাল করপোরেট", "মার্জিত বিজনেস", "সৃজনশীল ব্যক্তিগত"] },
}
type CardField = "name" | "job" | "company" | "phone" | "email" | "website" | "address" | "tagline"
type CardValues = Record<CardField, string>
type Card = { fields: CardValues; width: number; height: number; template: number; background: string; foreground: string; logo?: HTMLImageElement; photo?: HTMLImageElement }
const fields: CardField[] = ["name", "job", "company", "phone", "email", "website", "address", "tagline"]
const blank = Object.fromEntries(fields.map((field) => [field, ""])) as CardValues

function drawCard(card: Card, back: boolean) {
  const canvas = createCanvas(card.width * 300 / 25.4, card.height * 300 / 25.4)
  const context = get2dContext(canvas)
  const { width, height } = canvas
  context.fillStyle = card.background
  context.fillRect(0, 0, width, height)
  context.fillStyle = card.foreground
  if (card.template === 0) context.fillRect(0, 0, 15, height)
  if (card.template === 2) context.strokeRect(25, 25, width - 50, height - 50)
  if (card.template === 3) context.fillRect(0, 0, width, 20)
  const margin = 55
  const maxWidth = width - margin * 2
  context.textBaseline = "top"
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-bengali").trim() || "sans-serif"
  const lines = back ? [card.fields.company, card.fields.tagline, card.fields.website] : [card.fields.name, card.fields.job, card.fields.company, card.fields.phone, card.fields.email, card.fields.website, card.fields.address]
  const images = back ? [card.logo] : [card.logo, card.photo]
  let y = margin
  for (const [index, image] of images.entries()) {
    if (image) {
      const size = 76
      const scale = Math.min(size / image.naturalWidth, size / image.naturalHeight)
      context.drawImage(image, width - margin - size * (index + 1), margin, image.naturalWidth * scale, image.naturalHeight * scale)
    }
  }
  if (images.some(Boolean)) y += 95
  const textLines: { text: string; fontSize: number; bold: boolean }[] = []
  for (const [index, value] of lines.entries()) {
    if (!value.trim()) continue
    const fontSize = index === 0 ? 40 : 24
    context.font = `${index === 0 ? 700 : 400} ${fontSize}px ${family}, sans-serif`
    const available = width - margin * 2
    const words = value.trim().split(/\s+/u)
    let line = ""
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word
      if (line && context.measureText(candidate).width > available) {
        textLines.push({ text: line, fontSize, bold: index === 0 })
        line = word
      } else line = candidate
    }
    if (line) textLines.push({ text: line, fontSize, bold: index === 0 })
  }
  const textHeight = textLines.reduce((total, line) => total + line.fontSize * 1.45, 0)
  const scale = textHeight ? Math.min(1, (height - margin - y) / textHeight) : 1
  context.save()
  context.translate(margin, y)
  context.scale(scale, scale)
  y = 0
  for (const line of textLines) {
    context.font = `${line.bold ? 700 : 400} ${line.fontSize}px ${family}, sans-serif`
    context.fillText(line.text, 0, y, maxWidth)
    y += line.fontSize * 1.45
  }
  context.restore()
  return canvas
}

async function loadUpload(file: File): Promise<HTMLImageElement> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024 || !file.size) throw new Error("invalid")
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image
  } finally { URL.revokeObjectURL(url) }
}

export function BusinessCardTool() {
  const { language } = usePreferences()
  const t = labels[language]
  const [values, setValues] = useState(blank)
  const [vertical, setVertical] = useState(false)
  const [size, setSize] = useState({ width: "90", height: "50" })
  const [template, setTemplate] = useState(0)
  const [background, setBackground] = useState("#ffffff")
  const [foreground, setForeground] = useState("#171b2d")
  const [logo, setLogo] = useState<HTMLImageElement>()
  const [photo, setPhoto] = useState<HTMLImageElement>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const front = useRef<HTMLCanvasElement>(null)
  const reverse = useRef<HTMLCanvasElement>(null)
  const validSize = [size.width, size.height].every((value) => value.trim() && Number(value) >= 30 && Number(value) <= 120)
  const card = { fields: values, width: Number(size.width), height: Number(size.height), template, background, foreground, logo, photo }

  useEffect(() => {
    let active = true
    if (!validSize) return
    void document.fonts.ready.then(() => {
      if (!active) return
      for (const [target, isBack] of [[front.current, false], [reverse.current, true]] as const) {
        if (!target) continue
        const rendered = drawCard({ fields: values, width: Number(size.width), height: Number(size.height), template, background, foreground, logo, photo }, isBack)
        target.width = rendered.width
        target.height = rendered.height
        get2dContext(target).drawImage(rendered, 0, 0)
      }
    })
    return () => { active = false }
  }, [values, size, validSize, template, background, foreground, logo, photo, language])

  async function exportCard(format: "png" | "pdf", isBack: boolean) {
    setBusy(true)
    setError("")
    try {
      await document.fonts.ready
      const blob = await canvasToBlob(drawCard(card, isBack), "image/png")
      if (format === "png") downloadBlob(blob, `business-card-${isBack ? "back" : "front"}.png`)
      else {
        const pdf = await PDFDocument.create()
        const width = Number(size.width) * 72 / 25.4
        const height = Number(size.height) * 72 / 25.4
        for (const side of [false, true]) {
          const sideBlob = side === isBack ? blob : await canvasToBlob(drawCard(card, side), "image/png")
          const image = await pdf.embedPng(await sideBlob.arrayBuffer())
          pdf.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height })
        }
        downloadBlob(new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" }), "business-card.pdf")
      }
    } catch { setError(t.error) } finally { setBusy(false) }
  }

  return <div className="space-y-5">
    <Link href="/document-tools" className="text-sm text-brand">{t.back}</Link>
    <header><h1 className="text-2xl font-semibold">{t.title}</h1><p className="mt-1 text-sm text-muted-foreground">{t.privacy}</p></header>
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className="space-y-4 rounded-xl border border-border bg-surface p-4">
        <div className="grid gap-3 sm:grid-cols-2">{fields.map((field) => <label key={field} className="space-y-1 text-sm"><span className="block">{t[field]}</span><Input value={values[field]} onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))} /></label>)}</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">{t.template}<select className="h-11 w-full rounded-lg border border-border bg-background px-3" value={template} onChange={(event) => setTemplate(Number(event.target.value))}>{t.templates.map((item, index) => <option value={index} key={index}>{item}</option>)}</select></label>
          <label className="space-y-1 text-sm">{t.orientation}<select className="h-11 w-full rounded-lg border border-border bg-background px-3" value={vertical ? "vertical" : "horizontal"} onChange={(event) => {
            const next = event.target.value === "vertical"
            if (next !== vertical) setSize((current) => ({ width: current.height, height: current.width }))
            setVertical(next)
          }}><option value="horizontal">{t.horizontal}</option><option value="vertical">{t.vertical}</option></select></label>
          {(["width", "height"] as const).map((axis) => <label key={axis} className="space-y-1 text-sm"><span className="block">{t[axis]}</span><Input type="number" min={30} max={120} step="any" value={size[axis]} onChange={(event) => setSize((current) => ({ ...current, [axis]: event.target.value }))} /></label>)}
          {([[t.background, background, setBackground], [t.foreground, foreground, setForeground]] as const).map(([label, value, setter]) => <label key={label} className="space-y-1 text-sm"><span className="block">{label}</span><Input type="color" value={value} onChange={(event) => setter(event.target.value)} /></label>)}
          {([[t.logo, setLogo], [t.photo, setPhoto]] as const).map(([label, setter]) => <label key={label} className="space-y-1 text-sm"><span className="block">{label}</span><Input type="file" accept="image/jpeg,image/png,image/webp" onChange={async (event) => {
            const file = event.target.files?.[0]
            if (!file) { setter(undefined); return }
            try { setter(await loadUpload(file)); setError("") } catch { setter(undefined); setError(t.invalid) }
          }} /></label>)}
        </div>
        <p className="text-sm text-muted-foreground">{size.width} × {size.height} mm</p>
        {!validSize && <p role="alert" className="text-sm text-destructive">{t.sizeError}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="button" disabled={busy || !validSize} onClick={() => exportCard("pdf", false)}>{busy ? t.working : t.pdf}</Button>
      </section>
      <section className="space-y-4 rounded-xl border border-border bg-surface p-4">
        {([[t.front, front, false], [t.reverse, reverse, true]] as const).map(([label, ref, isBack]) => <div key={label} className="space-y-2">
          <h2 className="font-semibold">{label}</h2>
          <canvas ref={ref} role="img" aria-label={label} className="max-h-96 max-w-full rounded-lg border border-border" />
          <Button type="button" variant="outline" disabled={busy || !validSize} onClick={() => exportCard("png", isBack)}>{t.png} · {label}</Button>
        </div>)}
      </section>
    </div>
  </div>
}

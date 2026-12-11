"use client"

import { useEffect, useId, useRef, useState, type DragEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowLeft, ArrowUp, Download, Trash2, Upload } from "lucide-react"
import { PdfPreview } from "@/components/shared/PdfPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { imagesToPdf, type Orientation, type PageSize } from "@/lib/jpg-to-pdf"

type Item = { id: number; file: File; url: string; width: number; height: number }

export function JpgToPdfTool() {
  const { t, language } = useTranslations()
  const [files, setFiles] = useState<Item[]>([])
  const [output, setOutput] = useState<string | null>(null)
  const [orientation, setOrientation] = useState<Orientation>("auto")
  const [size, setSize] = useState<PageSize>("a4")
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const items = useRef<Item[]>([])
  const sequence = useRef(0)
  const token = useRef(0)
  const id = useId()
  useEffect(() => () => { token.current++; items.current.forEach(item => URL.revokeObjectURL(item.url)) }, [])
  useEffect(() => () => { if (output) URL.revokeObjectURL(output) }, [output])
  const text = (n: number) => localizeNumber(n, language)
  function update(next: Item[]) { items.current = next; setFiles(next); setOutput(null) }
  async function add(incoming: FileList | File[]) {
    if (busy) return
    const current = ++token.current
    setBusy(true); setError("")
    const valid: Item[] = []
    let invalid = false
    for (const file of Array.from(incoming)) {
      if (!/\.jpe?g$/i.test(file.name) || (file.type && file.type !== "image/jpeg")) { invalid = true; continue }
      try {
        const signature = new Uint8Array(await file.slice(0, 3).arrayBuffer())
        if (signature[0] !== 255 || signature[1] !== 216 || signature[2] !== 255) throw new Error("Invalid JPEG")
        const image = await createImageBitmap(file)
        const width = image.width, height = image.height
        image.close()
        if (!width || !height) throw new Error("Invalid image dimensions")
        valid.push({ id: sequence.current++, file, width, height, url: URL.createObjectURL(file) })
      } catch { invalid = true }
    }
    if (current !== token.current) { valid.forEach(item => URL.revokeObjectURL(item.url)); return }
    if (valid.length) update([...items.current, ...valid])
    if (invalid) setError(t("jpgToPdf.invalid"))
    setBusy(false)
    if (input.current) input.current.value = ""
  }
  function clear() { token.current++; items.current.forEach(item => URL.revokeObjectURL(item.url)); update([]); setError(""); setBusy(false); if (input.current) input.current.value = "" }
  function move(from: number, to: number) {
    if (to < 0 || to >= files.length || from === to) return
    const next = [...files]; const [item] = next.splice(from, 1); next.splice(to, 0, item); update(next)
  }
  function drop(event: DragEvent) { event.preventDefault(); setDragging(false); if (!busy && event.dataTransfer.files.length) void add(event.dataTransfer.files) }
  async function convert() {
    if (!files.length || busy) return
    const current = ++token.current
    setBusy(true); setError(""); setOutput(null)
    try {
      const bytes = await imagesToPdf(files.map(item => item.file), size, orientation)
      if (current === token.current) setOutput(URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" })))
    } catch { if (current === token.current) setError(t("jpgToPdf.error")) }
    finally { if (current === token.current) setBusy(false) }
  }
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
    <header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t("jpgToPdf.name")}</h1><p className="text-sm text-muted-foreground">{t("jpgToPdf.description")}</p></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6">
      <div onDragOver={event => { event.preventDefault(); if (!busy) setDragging(true) }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }} onDrop={drop} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center ${dragging ? "border-primary bg-accent" : "border-border"}`}><Upload className="size-8 text-brand" aria-hidden /><label htmlFor={id}>{t("jpgToPdf.upload")}</label><input ref={input} id={id} type="file" accept=".jpg,.jpeg,image/jpeg" multiple disabled={busy} className="sr-only" onChange={event => { if (event.currentTarget.files) void add(event.currentTarget.files) }} /><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{t("mergePdf.addMore")}</Button><p className="text-xs text-muted-foreground">{t("mergePdf.privacy")}</p></div>
      {busy && <p role="status">{t("jpgToPdf.processing")}</p>}{error && <p role="alert" className="text-destructive">{error}</p>}
      {files.length > 0 && <div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-4"><ol className="space-y-2">{files.map((item, index) => <li key={item.id} className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background p-2"><Image src={item.url} alt="" width={64} height={64} unoptimized className="size-16 shrink-0 rounded object-contain" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium" title={item.file.name}>{item.file.name}</span><span className="text-xs text-muted-foreground">{text(item.width)} × {text(item.height)} px</span></span><Button type="button" variant="ghost" size="icon-sm" disabled={busy || index === 0} aria-label={t("mergePdf.moveUp").replace("{file}", item.file.name)} onClick={() => move(index, index - 1)}><ArrowUp aria-hidden /></Button><Button type="button" variant="ghost" size="icon-sm" disabled={busy || index === files.length - 1} aria-label={t("mergePdf.moveDown").replace("{file}", item.file.name)} onClick={() => move(index, index + 1)}><ArrowDown aria-hidden /></Button><Button type="button" variant="ghost" size="icon-sm" disabled={busy} aria-label={t("mergePdf.remove").replace("{file}", item.file.name)} onClick={() => { URL.revokeObjectURL(item.url); update(files.filter(value => value.id !== item.id)) }}><Trash2 aria-hidden /></Button></li>)}</ol>
      <Button type="button" variant="outline" disabled={busy} onClick={clear}>{t("mergePdf.clear")}</Button>
      <label className="flex max-w-xs flex-col gap-1 text-sm">{t("jpgToPdf.orientation")}<select className="rounded-md border border-input bg-background p-2 focus-visible:outline-2 focus-visible:outline-ring" value={orientation} disabled={busy} onChange={event => { setOrientation(event.target.value as Orientation); setOutput(null) }}>{(["auto", "portrait", "landscape"] as const).map(value => <option key={value} value={value}>{t(`jpgToPdf.${value}`)}</option>)}</select></label>
      <label className="flex max-w-xs flex-col gap-1 text-sm">{t("jpgToPdf.size")}<select className="rounded-md border border-input bg-background p-2 focus-visible:outline-2 focus-visible:outline-ring" value={size} disabled={busy} onChange={event => { setSize(event.target.value as PageSize); setOutput(null) }}><option value="a4">A4</option><option value="letter">Letter</option><option value="fit">{t("jpgToPdf.fit")}</option></select></label>
      <div className="flex flex-wrap gap-2"><Button type="button" disabled={busy} onClick={() => void convert()}>{t("jpgToPdf.convert")}</Button>{output && <Button render={<a href={output} download="images-to-pdf.pdf" />}><Download aria-hidden />{t("mergePdf.download")}</Button>}{output && <Button type="button" variant="outline" onClick={clear}>{t("mergePdf.new")}</Button>}</div></div>{output && <PdfPreview source={output} title={t("jpgToPdf.result")} />}</div>}
    </section>
  </main>
}

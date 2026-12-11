"use client"

import { useEffect, useId, useRef, useState, type DragEvent } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Download,
  FileText,
  LoaderCircle,
  Plus,
  Scissors,
  Trash2,
  Upload,
} from "lucide-react"

import {
  PdfPreviewTabs,
  type PdfPreviewDocument,
} from "@/components/shared/PdfPreviewTabs"
import { PdfWorkspace } from "@/components/shared/PdfWorkspace"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getTool } from "@/data/tools"
import {
  groupsBySize,
  loadPdf,
  splitPdf,
  validateRanges,
  type PageRange,
  type RangeInput,
} from "@/lib/split-pdf"
import { zipPdfs } from "@/lib/zip"

const tool = getTool("split-pdf")
type Output = { name: string; range: PageRange; bytes: Uint8Array; url: string }

export function SplitPdfTool() {
  const { t, language } = useTranslations()
  const [file, setFile] = useState<File | null>(null)
  const [pages, setPages] = useState(0)
  /* Default to one file per page: "Split" should split on the first click.
     Page ranges remain one click away for custom extraction. */
  const [mode, setMode] = useState<"ranges" | "every">("every")
  const [rows, setRows] = useState<RangeInput[]>([{ start: "1", end: "" }])
  const [size, setSize] = useState("1")
  const [outputs, setOutputs] = useState<Output[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const generation = useRef(0)
  const id = useId()
  useEffect(() => () => { generation.current++ }, [])
  useEffect(() => () => { outputs.forEach(output => URL.revokeObjectURL(output.url)) }, [outputs])

  const text = (value: number) => localizeNumber(value, language)
  const formatSize = (bytes: number) => bytes < 1024 ? `${text(bytes)} B` : bytes < 1048576 ? `${text(Number((bytes / 1024).toFixed(1)))} KB` : `${text(Number((bytes / 1048576).toFixed(1)))} MB`
  const ranges = file ? mode === "ranges" ? validateRanges(rows, pages) : groupsBySize(pages, size) : null
  const rangeLabel = (range: PageRange) => t("splitPdf.range").replace("{start}", text(range.start)).replace("{end}", text(range.end))

  // Every document the workspace can show: the source PDF, then the parts.
  const documents: PdfPreviewDocument[] = [
    ...(file ? [{ id: "source", label: file.name, source: file }] : []),
    ...outputs.map((output, index) => ({ id: `o${index}`, label: output.name, source: output.url })),
  ]

  async function selectFile(selected: File) {
    if (busy) return
    setError("")
    if (!selected.name.toLowerCase().endsWith(".pdf") || (selected.type && selected.type !== "application/pdf")) {
      setError(t("mergePdf.invalid"))
      return
    }
    const current = ++generation.current
    setBusy(true)
    try {
      const document = await loadPdf(selected)
      if (current !== generation.current) return
      const count = document.getPageCount()
      if (!count) throw new Error("Empty PDF")
      setFile(selected)
      setPages(count)
      setRows([{ start: "1", end: String(count) }])
      setSize("1")
      setOutputs([])
      setActiveId("source")
    } catch {
      if (current === generation.current) setError(t("mergePdf.readError").replace("{file}", selected.name))
    } finally {
      if (current === generation.current) setBusy(false)
      if (input.current) input.current.value = ""
    }
  }
  function reset() {
    generation.current++
    setFile(null); setPages(0); setOutputs([]); setRows([{ start: "1", end: "" }]); setSize("1"); setError(""); setBusy(false); setProgress(0); setActiveId(null)
    if (input.current) input.current.value = ""
  }
  function settingsChanged() { setOutputs([]); setError(""); setActiveId("source") }
  async function generate() {
    if (!file || !ranges || busy) return
    const current = ++generation.current
    setBusy(true); setError(""); setOutputs([]); setProgress(0); setActiveId(null)
    try {
      const parts = await splitPdf(file, ranges, value => { if (current === generation.current) setProgress(value) })
      if (current !== generation.current) return
      const produced = parts.map((bytes, index) => ({ name: `document_part_${index + 1}.pdf`, range: ranges[index], bytes, url: URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" })) }))
      setOutputs(produced)
      setActiveId("o0")
    } catch {
      if (current === generation.current) setError(t("splitPdf.saveError"))
    } finally { if (current === generation.current) setBusy(false) }
  }
  async function downloadZip() {
    if (!outputs.length || busy) return
    setBusy(true); setError("")
    try {
      const bytes = await zipPdfs(outputs)
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/zip" }))
      const link = document.createElement("a")
      link.href = url; link.download = "split-documents.zip"; link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch { setError(t("splitPdf.saveError")) } finally { setBusy(false) }
  }
  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault(); setDragging(false)
    if (!busy && event.dataTransfer.files.length) {
      if (event.dataTransfer.files.length !== 1) setError(t("mergePdf.invalid"))
      else void selectFile(event.dataTransfer.files[0])
    }
  }
  const dragOver = (event: DragEvent<HTMLDivElement>) => { event.preventDefault(); if (!busy) setDragging(true) }
  const dragLeave = (event: DragEvent<HTMLDivElement>) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }

  const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
    <input ref={input} id={id} type="file" accept=".pdf,application/pdf" disabled={busy} className="sr-only" onChange={event => { const selected = event.currentTarget.files?.[0]; if (selected) void selectFile(selected) }} />
    <header className="space-y-3">
      <Link href="/tools" className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-muted-foreground hover:text-brand focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link>
      <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground"><Scissors aria-hidden /></span><div><h1 className="text-2xl font-semibold">{tool.name[language]}</h1><p className="text-sm text-muted-foreground">{tool.description[language]}</p></div></div>
    </header>
    {!file ? (
      <section className="space-y-4 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6">
        <div onDragOver={dragOver} onDragLeave={dragLeave} onDrop={drop} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors ${dragging ? "border-primary bg-accent" : "border-border bg-muted/30"}`}>
          <Upload className="size-8 text-brand" aria-hidden /><label htmlFor={id} className="cursor-pointer text-sm font-medium">{t("splitPdf.upload")}</label>
          <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}><Plus aria-hidden />{t("splitPdf.replace")}</Button>
          <p className="text-xs text-muted-foreground">{t("mergePdf.privacy")}</p>
        </div>
        <div aria-live="polite" className="min-h-5 text-sm">{error && <p role="alert" className="text-destructive">{error}</p>}</div>
      </section>
    ) : (
      <PdfWorkspace
        dragging={dragging}
        onDragOver={dragOver}
        onDragLeave={dragLeave}
        onDrop={drop}
        preview={<PdfPreviewTabs documents={documents} activeId={activeId ?? undefined} onSelect={setActiveId} height={560} />}
        panel={<>
          <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-3"><FileText className="size-5 shrink-0 text-brand" aria-hidden /><div className="min-w-0 flex-1"><p className="truncate font-medium" title={file.name}>{file.name}</p><p className="text-sm text-muted-foreground">{formatSize(file.size)} · {t("splitPdf.pages")}: {text(pages)}</p></div><Button type="button" variant="ghost" size="icon-sm" disabled={busy} aria-label={t("splitPdf.remove")} onClick={reset}><Trash2 aria-hidden /></Button></div>
          <fieldset disabled={busy} className="space-y-4"><legend className="sr-only">{t("splitPdf.split")}</legend><div className="flex flex-wrap gap-2" role="group" aria-label={t("splitPdf.split")}>
            {(["ranges", "every"] as const).map(option => <Button key={option} type="button" variant={mode === option ? "default" : "outline"} aria-pressed={mode === option} onClick={() => { setMode(option); settingsChanged() }}>{t(`splitPdf.${option}`)}</Button>)}
          </div>
          {mode === "ranges" ? <div className="space-y-3">{rows.map((row, index) => <div key={index} className="flex items-end gap-2"><label className="min-w-0 flex-1 space-y-1 text-sm"><span>{t("splitPdf.start")} {text(index + 1)}</span><input className={inputClass} type="number" min="1" max={pages} value={row.start} onChange={event => { const value = event.target.value; setRows(previous => previous.map((item, i) => i === index ? { ...item, start: value } : item)); settingsChanged() }} /></label><label className="min-w-0 flex-1 space-y-1 text-sm"><span>{t("splitPdf.end")} {text(index + 1)}</span><input className={inputClass} type="number" min="1" max={pages} value={row.end} onChange={event => { const value = event.target.value; setRows(previous => previous.map((item, i) => i === index ? { ...item, end: value } : item)); settingsChanged() }} /></label><Button type="button" variant="ghost" size="icon" disabled={rows.length === 1} aria-label={`${t("splitPdf.removeRange")} ${text(index + 1)}`} onClick={() => { setRows(previous => previous.filter((_, i) => i !== index)); settingsChanged() }}><Trash2 aria-hidden /></Button></div>)}<Button type="button" variant="outline" onClick={() => { setRows(previous => [...previous, { start: "", end: "" }]); settingsChanged() }}><Plus aria-hidden />{t("splitPdf.addRange")}</Button></div> : <label className="block max-w-xs space-y-1 text-sm"><span>{t("splitPdf.perFile")}</span><input className={inputClass} type="number" min="1" max={pages} value={size} onChange={event => { setSize(event.target.value); settingsChanged() }} /></label>}
          </fieldset>
          {ranges ? <p className="text-sm text-muted-foreground">{t("splitPdf.expected").replace("{count}", text(ranges.length))}</p> : <p className="text-sm text-destructive" role="alert">{t(mode === "ranges" ? "splitPdf.invalidRanges" : "splitPdf.invalidSize")}</p>}
          <Button type="button" size="lg" className="w-full" disabled={!ranges || busy} onClick={() => void generate()}>{busy && progress ? <LoaderCircle className="animate-spin" aria-hidden /> : <Scissors aria-hidden />}{busy && progress ? t("splitPdf.processing").replace("{current}", text(progress)).replace("{total}", text(ranges?.length ?? 0)) : t("splitPdf.split")}</Button>
          <div aria-live="polite" className="min-h-5 text-sm">{error && <p role="alert" className="text-destructive">{error}</p>}</div>
          {outputs.length > 0 && <div className="space-y-3"><p className="text-sm text-positive">{t("splitPdf.success")}</p><ol className="space-y-2">{outputs.map((output) => <li key={output.name} className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background p-3"><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{output.name}</span><span className="text-xs text-muted-foreground">{rangeLabel(output.range)}</span></span><Button render={<a href={output.url} download={output.name} />} variant="outline" size="sm"><Download aria-hidden />{t("mergePdf.download")}</Button></li>)}</ol><div className="flex flex-wrap gap-2"><Button type="button" disabled={busy} onClick={() => void downloadZip()}><Download aria-hidden />{t("splitPdf.zip")}</Button><Button type="button" variant="outline" disabled={busy} onClick={reset}>{t("mergePdf.new")}</Button></div></div>}
        </>}
      />
    )}
  </div>
}

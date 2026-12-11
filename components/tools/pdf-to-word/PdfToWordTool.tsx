"use client"

import { useEffect, useId, useRef, useState, type DragEvent } from "react"
import type { PDFDocumentProxy } from "pdfjs-dist"
import Link from "next/link"
import { ArrowLeft, Download, Upload } from "lucide-react"
import { PdfPreview } from "@/components/shared/PdfPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getPdfjs } from "@/lib/pdfjs"
import { NoExtractableTextError, pdfToWord } from "@/lib/pdf-to-word"

export function PdfToWordTool() {
  const { t, language } = useTranslations()
  const [file, setFile] = useState<File | null>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [output, setOutput] = useState<string | null>(null)
  const [emptyPages, setEmptyPages] = useState(0)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState("")
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const token = useRef(0)
  const id = useId()
  useEffect(() => () => { token.current++ }, [])
  useEffect(() => () => { if (doc) void doc.loadingTask.destroy() }, [doc])
  useEffect(() => () => { if (output) URL.revokeObjectURL(output) }, [output])
  const number = (value: number) => localizeNumber(value, language)
  async function upload(next: File) {
    if (busy) return
    setError("")
    if (!next.name.toLowerCase().endsWith(".pdf") || (next.type && next.type !== "application/pdf")) { setError(t("mergePdf.invalid")); return }
    const current = ++token.current
    setBusy(true)
    try {
      const pdfjs = await getPdfjs()
      const loading = pdfjs.getDocument({ data: new Uint8Array(await next.arrayBuffer()) })
      try {
        const loaded = await loading.promise
        if (!loaded.numPages) throw new Error("Empty PDF")
        if (current !== token.current) { await loading.destroy(); return }
        setDoc(loaded); setFile(next); setOutput(null); setEmptyPages(0)
      } catch (cause) { await loading.destroy(); throw cause }
    } catch { if (current === token.current) setError(t("mergePdf.readError").replace("{file}", next.name)) }
    finally { if (current === token.current) setBusy(false); if (input.current) input.current.value = "" }
  }
  function reset() { token.current++; setDoc(null); setFile(null); setOutput(null); setEmptyPages(0); setError(""); setBusy(false); setProgress(0); if (input.current) input.current.value = "" }
  function drop(event: DragEvent) { event.preventDefault(); setDragging(false); if (busy) return; if (event.dataTransfer.files.length === 1) void upload(event.dataTransfer.files[0]); else setError(t("mergePdf.invalid")) }
  async function convert() {
    if (!doc || busy) return
    const current = ++token.current
    setBusy(true); setError(""); setOutput(null); setEmptyPages(0)
    try {
      const result = await pdfToWord(doc, page => { if (current === token.current) setProgress(page) })
      if (current === token.current) { setOutput(URL.createObjectURL(result.blob)); setEmptyPages(result.emptyPages) }
    } catch (cause) { if (current === token.current) setError(t(cause instanceof NoExtractableTextError ? "pdfToWord.noText" : "pdfToWord.error")) }
    finally { if (current === token.current) { setBusy(false); setProgress(0) } }
  }
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-6"><header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t("pdfToWord.name")}</h1><p className="text-sm text-muted-foreground">{t("pdfToWord.description")}</p></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"><div onDragOver={event => { event.preventDefault(); if (!busy) setDragging(true) }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }} onDrop={drop} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center ${dragging ? "border-primary bg-accent" : "border-border"}`}><Upload className="size-8 text-brand" aria-hidden /><label htmlFor={id}>{t("splitPdf.upload")}</label><input ref={input} id={id} type="file" accept=".pdf,application/pdf" disabled={busy} className="sr-only" onChange={event => { const next = event.currentTarget.files?.[0]; if (next) void upload(next) }} /><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{t("splitPdf.replace")}</Button><p className="text-xs text-muted-foreground">{t("mergePdf.privacy")}</p></div>
      <p className="text-sm text-muted-foreground">{t("pdfToWord.limit")}</p>{busy && <p role="status">{progress && doc ? t("pdfToWord.processing").replace("{current}", number(progress)).replace("{total}", number(doc.numPages)) : t("rotatePdf.processing")}</p>}{error && <p role="alert" className="text-destructive">{error}</p>}
      {file && doc && <><div className="flex flex-wrap items-center gap-3"><p className="min-w-0 flex-1 break-all text-sm">{file.name} · {number(Number((file.size / 1024).toFixed(1)))} KB · {t("splitPdf.pages")}: {number(doc.numPages)}</p><Button type="button" variant="outline" disabled={busy} onClick={reset}>{t("splitPdf.remove")}</Button></div><div className="grid items-start gap-4 lg:grid-cols-2"><div className="space-y-3"><Button type="button" disabled={busy} onClick={() => void convert()}>{t("pdfToWord.convert")}</Button>{output && <div className="space-y-3"><p className="text-sm text-positive">{t("pdfToWord.success")}</p>{emptyPages > 0 && <p role="status" className="text-sm text-muted-foreground">{t("pdfToWord.partial")}</p>}<div className="flex flex-wrap gap-2"><Button render={<a href={output} download="converted-document.docx" />}><Download aria-hidden />{t("pdfToWord.download")}</Button><Button type="button" variant="outline" onClick={reset}>{t("mergePdf.new")}</Button></div></div>}</div><PdfPreview source={file} title={file.name} /></div></>}
    </section></main>
}

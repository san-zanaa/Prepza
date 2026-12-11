"use client"

import { useEffect, useId, useMemo, useRef, useState, type DragEvent } from "react"
import Link from "next/link"
import { ArrowLeft, Download, Upload } from "lucide-react"
import { PdfPreview } from "@/components/shared/PdfPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { previewDocument, readWordDocument, wordPreviewToPdf } from "@/lib/word-to-pdf"

export function WordToPdfTool() {
  const { t, language } = useTranslations()
  const [file, setFile] = useState<File | null>(null)
  const [html, setHtml] = useState("")
  const [ready, setReady] = useState(false)
  const [output, setOutput] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const token = useRef(0)
  const id = useId()
  const srcDoc = useMemo(() => previewDocument(html), [html])
  useEffect(() => () => { token.current++ }, [])
  useEffect(() => () => { if (output) URL.revokeObjectURL(output) }, [output])
  async function upload(next: File) {
    if (busy) return
    setError("")
    if (!next.name.toLowerCase().endsWith(".docx") || (next.type && next.type !== "application/vnd.openxmlformats-officedocument.wordprocessingml.document" && next.type !== "application/zip")) { setError(t("wordToPdf.invalid")); return }
    const current = ++token.current
    setBusy(true)
    try {
      const content = await readWordDocument(next)
      if (current === token.current) { if (!file || content !== html) setReady(false); setHtml(content); setFile(next); setOutput(null) }
    } catch { if (current === token.current) setError(t("wordToPdf.invalid")) }
    finally { if (current === token.current) setBusy(false); if (input.current) input.current.value = "" }
  }
  function reset() { token.current++; setFile(null); setHtml(""); setReady(false); setOutput(null); setError(""); setBusy(false); if (input.current) input.current.value = "" }
  function drop(event: DragEvent) { event.preventDefault(); setDragging(false); if (busy) return; if (event.dataTransfer.files.length === 1) void upload(event.dataTransfer.files[0]); else setError(t("wordToPdf.invalid")) }
  async function convert() {
    if (!frame.current || !file || !ready || busy) return
    const current = ++token.current
    setBusy(true); setError(""); setOutput(null)
    try {
      const bytes = await wordPreviewToPdf(frame.current)
      if (current === token.current) setOutput(URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" })))
    } catch { if (current === token.current) setError(t("wordToPdf.error")) }
    finally { if (current === token.current) setBusy(false) }
  }
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-6"><header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t("wordToPdf.name")}</h1><p className="text-sm text-muted-foreground">{t("wordToPdf.description")}</p></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"><div onDragOver={event => { event.preventDefault(); if (!busy) setDragging(true) }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }} onDrop={drop} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center ${dragging ? "border-primary bg-accent" : "border-border"}`}><Upload className="size-8 text-brand" aria-hidden /><label htmlFor={id}>{t("wordToPdf.upload")}</label><input ref={input} id={id} type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={busy} className="sr-only" onChange={event => { const next = event.currentTarget.files?.[0]; if (next) void upload(next) }} /><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{t("splitPdf.replace")}</Button><p className="text-xs text-muted-foreground">{t("mergePdf.privacy")}</p></div>
      <p className="text-sm text-muted-foreground">{t("wordToPdf.limit")}</p>{busy && <p role="status">{t("wordToPdf.processing")}</p>}{error && <p role="alert" className="text-destructive">{error}</p>}
      {file && <><div className="flex flex-wrap items-center gap-3"><p className="min-w-0 flex-1 break-all text-sm">{file.name} · {localizeNumber(Number((file.size / 1024).toFixed(1)), language)} KB</p><Button type="button" variant="outline" disabled={busy} onClick={reset}>{t("splitPdf.remove")}</Button></div><div className="grid items-start gap-4 lg:grid-cols-2"><div className="space-y-3"><h2 className="font-medium">{t("wordToPdf.preview")}</h2><div className="overflow-auto rounded-lg border border-border bg-white"><iframe ref={frame} title={t("wordToPdf.preview")} sandbox="allow-same-origin" srcDoc={srcDoc} onLoad={() => setReady(true)} className="h-[520px] w-[794px] border-0" /></div><div className="flex flex-wrap gap-2"><Button type="button" disabled={busy || !ready} onClick={() => void convert()}>{t("wordToPdf.convert")}</Button>{output && <Button render={<a href={output} download="document.pdf" />}><Download aria-hidden />{t("mergePdf.download")}</Button>}{output && <Button type="button" variant="outline" onClick={reset}>{t("mergePdf.new")}</Button>}</div></div>{output && <PdfPreview source={output} title={t("wordToPdf.result")} />}</div></>}
    </section></main>
}

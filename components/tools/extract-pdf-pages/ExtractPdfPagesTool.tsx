"use client"

import { useEffect, useId, useRef, useState, type DragEvent } from "react"
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist"
import Link from "next/link"
import { ArrowLeft, Download, Upload } from "lucide-react"
import { PdfPreviewTabs } from "@/components/shared/PdfPreviewTabs"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getPdfjs } from "@/lib/pdfjs"
import { extractPdfPages } from "@/lib/extract-pdf-pages"

function Thumbnail({ doc, index }: { doc: PDFDocumentProxy; index: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(false)
  const [failed, setFailed] = useState(false)
  const { t } = useTranslations()
  useEffect(() => {
    const node = canvas.current
    if (!node) return
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) setVisible(true) }, { rootMargin: "500px" })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!visible) return
    let cancelled = false
    let task: RenderTask | undefined
    const element = canvas.current
    void (async () => {
      try {
        const page = await doc.getPage(index + 1)
        if (cancelled || !element) return
        const base = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({ scale: 150 / base.width })
        element.width = Math.ceil(viewport.width * 2); element.height = Math.ceil(viewport.height * 2)
        const context = element.getContext("2d")
        if (!context) throw new Error("Canvas unavailable")
        task = page.render({ canvas: element, canvasContext: context, viewport, transform: [2, 0, 0, 2, 0, 0] })
        await task.promise
      } catch { if (!cancelled) setFailed(true) }
    })()
    return () => { cancelled = true; task?.cancel() }
  }, [doc, index, visible])
  return <><canvas ref={canvas} className="mx-auto max-h-48 w-auto max-w-full bg-white shadow-sm" aria-hidden />{failed && <span className="text-xs text-destructive">{t("pdfPreview.pageError")}</span>}</>
}

export function ExtractPdfPagesTool() {
  const { t, language } = useTranslations()
  const [file, setFile] = useState<File | null>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [selected, setSelected] = useState<number[]>([])
  const [output, setOutput] = useState<string | null>(null)
  const [outputCount, setOutputCount] = useState(0)
  const [active, setActive] = useState("input")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const request = useRef(0)
  const id = useId()
  useEffect(() => () => { request.current++ }, [])
  useEffect(() => () => { if (doc) void doc.loadingTask.destroy() }, [doc])
  useEffect(() => () => { if (output) URL.revokeObjectURL(output) }, [output])
  const number = (value: number) => localizeNumber(value, language)
  async function upload(next: File) {
    if (busy) return
    setError("")
    if (!next.name.toLowerCase().endsWith(".pdf") || (next.type && next.type !== "application/pdf")) { setError(t("mergePdf.invalid")); return }
    const token = ++request.current
    setBusy(true)
    try {
      const pdfjs = await getPdfjs()
      const loading = pdfjs.getDocument({ data: new Uint8Array(await next.arrayBuffer()) })
      try {
        const loaded = await loading.promise
        if (!loaded.numPages) throw new Error("Empty PDF")
        if (token !== request.current) { await loading.destroy(); return }
        setDoc(loaded); setFile(next); setSelected([]); setOutput(null); setOutputCount(0); setActive("input")
      } catch (cause) { await loading.destroy(); throw cause }
    } catch { if (token === request.current) setError(t("mergePdf.readError").replace("{file}", next.name)) }
    finally { if (token === request.current) setBusy(false); if (input.current) input.current.value = "" }
  }
  function reset() { request.current++; setDoc(null); setFile(null); setSelected([]); setOutput(null); setOutputCount(0); setActive("input"); setError(""); setBusy(false); if (input.current) input.current.value = "" }
  function select(next: number[]) { setSelected(next); setOutput(null); setActive("input"); setError("") }
  function drop(event: DragEvent) { event.preventDefault(); setDragging(false); if (busy) return; if (event.dataTransfer.files.length === 1) void upload(event.dataTransfer.files[0]); else setError(t("mergePdf.invalid")) }
  async function extract() {
    if (!file || !selected.length || busy) return
    const token = ++request.current
    setBusy(true); setError(""); setOutput(null)
    try {
      const bytes = await extractPdfPages(file, selected)
      if (token === request.current) { setOutput(URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }))); setOutputCount(selected.length); setActive("output") }
    } catch { if (token === request.current) setError(t("extractPdf.error")) }
    finally { if (token === request.current) setBusy(false) }
  }
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-6"><header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t("extractPdf.name")}</h1><p className="text-sm text-muted-foreground">{t("extractPdf.description")}</p></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"><div onDragOver={event => { event.preventDefault(); if (!busy) setDragging(true) }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }} onDrop={drop} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center ${dragging ? "border-primary bg-accent" : "border-border"}`}><Upload className="size-8 text-brand" aria-hidden /><label htmlFor={id}>{t("splitPdf.upload")}</label><input ref={input} id={id} type="file" accept=".pdf,application/pdf" disabled={busy} className="sr-only" onChange={event => { const next = event.currentTarget.files?.[0]; if (next) void upload(next) }} /><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{t("splitPdf.replace")}</Button><p className="text-xs text-muted-foreground">{t("mergePdf.privacy")}</p></div>
      {busy && <p role="status">{t("rotatePdf.processing")}</p>}{error && <p role="alert" className="text-destructive">{error}</p>}
      {file && doc && <><div className="flex flex-wrap items-center gap-3"><p className="min-w-0 flex-1 break-all text-sm">{file.name} · {number(Number((file.size / 1024).toFixed(1)))} KB · {t("splitPdf.pages")}: {number(doc.numPages)}</p><Button type="button" variant="outline" disabled={busy} onClick={reset}>{t("splitPdf.remove")}</Button></div><div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-4"><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => select(Array.from({ length: doc.numPages }, (_, i) => i))}>{t("rotatePdf.selectAll")}</Button><Button type="button" variant="outline" disabled={busy} onClick={() => select([])}>{t("rotatePdf.deselect")}</Button><Button type="button" variant="outline" disabled={busy} onClick={() => select(Array.from({ length: doc.numPages }, (_, i) => i).filter(i => i % 2 === 0))}>{t("rotatePdf.odd")}</Button><Button type="button" variant="outline" disabled={busy} onClick={() => select(Array.from({ length: doc.numPages }, (_, i) => i).filter(i => i % 2 === 1))}>{t("rotatePdf.even")}</Button></div><p className="text-sm text-muted-foreground" aria-live="polite">{t("rotatePdf.selected").replace("{count}", number(selected.length))}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">{Array.from({ length: doc.numPages }, (_, index) => <label key={index} className={`cursor-pointer space-y-2 rounded-lg border-2 bg-background p-3 focus-within:outline-2 focus-within:outline-ring ${selected.includes(index) ? "border-primary bg-accent" : "border-border"}`}><span className="flex items-center gap-2 text-sm"><input type="checkbox" disabled={busy} checked={selected.includes(index)} onChange={event => select(event.target.checked ? [...selected, index] : selected.filter(value => value !== index))} aria-label={t("rotatePdf.selectPage").replace("{page}", number(index + 1))} />{t("rotatePdf.page").replace("{page}", number(index + 1))}</span><div className="flex min-h-24 items-center justify-center overflow-hidden"><Thumbnail key={file.name + file.lastModified} doc={doc} index={index} /></div></label>)}</div>
      <div className="flex flex-wrap gap-2"><Button type="button" disabled={busy || !selected.length} onClick={() => void extract()}>{t("extractPdf.extract")}</Button>{output && <Button render={<a href={output} download="extracted-pages.pdf" />}><Download aria-hidden />{t("mergePdf.download")}</Button>}{output && <Button type="button" variant="outline" onClick={reset}>{t("mergePdf.new")}</Button>}</div>{output && <p className="text-sm text-muted-foreground" aria-live="polite">{t("extractPdf.outputPages").replace("{count}", number(outputCount))}</p>}</div><PdfPreviewTabs activeId={active} onSelect={setActive} documents={[{ id: "input", label: file.name, source: file }, ...(output ? [{ id: "output", label: t("extractPdf.result"), source: output }] : [])]} /></div></>}
    </section></main>
}

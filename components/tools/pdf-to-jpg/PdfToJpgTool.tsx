"use client"

import { useEffect, useId, useRef, useState, type DragEvent } from "react"
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Download, Upload } from "lucide-react"
import { PdfPreview } from "@/components/shared/PdfPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getPdfjs } from "@/lib/pdfjs"
import { zipPdfs } from "@/lib/zip"

type Output = { page: number; blob: Blob; url: string }
type Resolution = "low" | "medium" | "high"
const scales: Record<Resolution, number> = { low: 1, medium: 1.5, high: 2 }

function Thumbnail({ doc, pageNumber }: { doc: PDFDocumentProxy; pageNumber: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) setVisible(true) }, { rootMargin: "500px" })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!visible) return
    let cancelled = false
    let task: RenderTask | undefined
    const element = canvas.current
    void (async () => {
      try {
        const page = await doc.getPage(pageNumber)
        if (cancelled || !element) return
        const base = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({ scale: 160 / base.width })
        element.width = Math.ceil(viewport.width * 2); element.height = Math.ceil(viewport.height * 2)
        const context = element.getContext("2d")
        if (!context) return
        task = page.render({ canvas: element, canvasContext: context, viewport, transform: [2, 0, 0, 2, 0, 0] })
        await task.promise
      } catch { /* Document replacement or navigation can cancel rendering. */ }
    })()
    return () => { cancelled = true; task?.cancel() }
  }, [doc, pageNumber, visible])
  return <canvas ref={canvas} className="mx-auto max-h-48 max-w-full bg-white shadow-sm" aria-hidden />
}

export function PdfToJpgTool() {
  const { t, language } = useTranslations()
  const [file, setFile] = useState<File | null>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [selected, setSelected] = useState<number[]>([])
  const [resolution, setResolution] = useState<Resolution>("medium")
  const [outputs, setOutputs] = useState<Output[]>([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState("")
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const request = useRef(0)
  const id = useId()
  useEffect(() => () => { request.current++ }, [])
  useEffect(() => () => { if (doc) void doc.loadingTask.destroy() }, [doc])
  useEffect(() => () => { outputs.forEach(output => URL.revokeObjectURL(output.url)) }, [outputs])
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
        setDoc(loaded); setFile(next); setSelected(Array.from({ length: loaded.numPages }, (_, i) => i + 1)); setOutputs([])
      } catch (cause) { await loading.destroy(); throw cause }
    } catch { if (token === request.current) setError(t("mergePdf.readError").replace("{file}", next.name)) }
    finally { if (token === request.current) setBusy(false); if (input.current) input.current.value = "" }
  }
  function reset() { request.current++; setDoc(null); setFile(null); setSelected([]); setOutputs([]); setError(""); setProgress(0); setBusy(false); if (input.current) input.current.value = "" }
  function drop(event: DragEvent) { event.preventDefault(); setDragging(false); if (busy) return; if (event.dataTransfer.files.length === 1) void upload(event.dataTransfer.files[0]); else setError(t("mergePdf.invalid")) }
  async function convert() {
    if (!doc || !selected.length || busy) return
    const token = ++request.current
    const generated: Output[] = []
    setBusy(true); setError(""); setOutputs([]); setProgress(0)
    try {
      const pages = [...selected].sort((a, b) => a - b)
      for (const [index, pageNumber] of pages.entries()) {
        if (token !== request.current) break
        setProgress(index + 1)
        const page = await doc.getPage(pageNumber)
        const viewport = page.getViewport({ scale: scales[resolution] })
        if (viewport.width * viewport.height > 40000000) throw new Error("Page too large")
        const canvas = document.createElement("canvas")
        try {
          canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height)
          const context = canvas.getContext("2d")
          if (!context) throw new Error("Canvas unavailable")
          context.fillStyle = "white"; context.fillRect(0, 0, canvas.width, canvas.height)
          await page.render({ canvas, canvasContext: context, viewport, background: "white" }).promise
          const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("JPEG encoding failed")), "image/jpeg", 0.92))
          if (token !== request.current) break
          generated.push({ page: pageNumber, blob, url: URL.createObjectURL(blob) })
        } finally { canvas.width = 0; canvas.height = 0 }
      }
      if (token === request.current) setOutputs(generated)
      else generated.forEach(item => URL.revokeObjectURL(item.url))
    } catch { generated.forEach(item => URL.revokeObjectURL(item.url)); if (token === request.current) setError(t("pdfToJpg.error")) }
    finally { if (token === request.current) { setBusy(false); setProgress(0) } }
  }
  async function downloadZip() {
    if (busy || !outputs.length) return
    setBusy(true); setError("")
    try {
      const entries = await Promise.all(outputs.map(async item => ({ name: `page-${item.page}.jpg`, bytes: new Uint8Array(await item.blob.arrayBuffer()) })))
      const bytes = await zipPdfs(entries)
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/zip" }))
      const link = document.createElement("a"); link.href = url; link.download = "pdf-pages.zip"; link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch { setError(t("pdfToJpg.error")) } finally { setBusy(false) }
  }
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
    <header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t("pdfToJpg.name")}</h1><p className="text-sm text-muted-foreground">{t("pdfToJpg.description")}</p></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6">
      <div onDragOver={event => { event.preventDefault(); if (!busy) setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={drop} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center ${dragging ? "border-primary bg-accent" : "border-border"}`}><Upload className="size-8 text-brand" aria-hidden /><label htmlFor={id}>{t("splitPdf.upload")}</label><input ref={input} id={id} type="file" accept=".pdf,application/pdf" className="sr-only" disabled={busy} onChange={event => { const next = event.currentTarget.files?.[0]; if (next) void upload(next) }} /><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{t("splitPdf.replace")}</Button><p className="text-xs text-muted-foreground">{t("mergePdf.privacy")}</p></div>
      {busy && <p role="status">{progress ? t("pdfToJpg.processing").replace("{current}", number(progress)).replace("{total}", number(selected.length)) : t("rotatePdf.processing")}</p>}{error && <p role="alert" className="text-destructive">{error}</p>}
      {file && doc && <><div className="flex flex-wrap items-center gap-3"><p className="min-w-0 flex-1 break-all text-sm">{file.name} · {number(Number((file.size / 1024).toFixed(1)))} KB · {t("splitPdf.pages")}: {number(doc.numPages)}</p><Button type="button" variant="outline" disabled={busy} onClick={reset}>{t("splitPdf.remove")}</Button></div>
      <div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-4"><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => { setSelected(Array.from({ length: doc.numPages }, (_, i) => i + 1)); setOutputs([]) }}>{t("rotatePdf.selectAll")}</Button><Button type="button" variant="outline" disabled={busy} onClick={() => { setSelected([]); setOutputs([]) }}>{t("rotatePdf.deselect")}</Button><span className="self-center text-sm text-muted-foreground">{t("rotatePdf.selected").replace("{count}", number(selected.length))}</span></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">{Array.from({ length: doc.numPages }, (_, index) => { const pageNumber = index + 1; return <label key={pageNumber} className={`cursor-pointer space-y-2 rounded-lg border-2 bg-background p-3 focus-within:outline-2 focus-within:outline-ring ${selected.includes(pageNumber) ? "border-primary bg-accent" : "border-border"}`}><span className="flex items-center gap-2 text-sm"><input type="checkbox" disabled={busy} checked={selected.includes(pageNumber)} onChange={event => { setSelected(event.target.checked ? [...selected, pageNumber] : selected.filter(value => value !== pageNumber)); setOutputs([]) }} aria-label={t("rotatePdf.selectPage").replace("{page}", number(pageNumber))} />{t("rotatePdf.page").replace("{page}", number(pageNumber))}</span><div className="flex min-h-24 items-center justify-center overflow-hidden"><Thumbnail doc={doc} pageNumber={pageNumber} /></div></label> })}</div>
      <label className="flex max-w-xs flex-col gap-1 text-sm">{t("pdfToJpg.resolution")}<select className="rounded-md border border-input bg-background p-2 focus-visible:outline-2 focus-visible:outline-ring" value={resolution} disabled={busy} onChange={event => { setResolution(event.target.value as Resolution); setOutputs([]) }}>{(["low", "medium", "high"] as const).map(value => <option key={value} value={value}>{t(`pdfToJpg.${value}`)}</option>)}</select></label>
      <Button type="button" disabled={busy || !selected.length} onClick={() => void convert()}>{t("pdfToJpg.convert")}</Button></div><PdfPreview source={file} title={file.name} /></div>
      {outputs.length > 0 && <section className="space-y-4" aria-label={t("pdfToJpg.output")}><h2 className="text-lg font-semibold">{t("pdfToJpg.output")}</h2><div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{outputs.map(item => <div key={item.page} className="space-y-2 rounded-lg border border-border p-3"><Image src={item.url} alt={t("pdfToJpg.imageAlt").replace("{page}", number(item.page))} width={600} height={800} unoptimized className="h-48 w-full object-contain" /><p className="text-sm">page-{number(item.page)}.jpg</p><Button variant="outline" render={<a href={item.url} download={`page-${item.page}.jpg`} />}><Download aria-hidden />{t("mergePdf.download")}</Button></div>)}</div><Button type="button" disabled={busy} onClick={() => void downloadZip()}><Download aria-hidden />{t("pdfToJpg.zip")}</Button></section>}</>}
    </section>
  </main>
}

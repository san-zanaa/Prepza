"use client"

import { useEffect, useId, useRef, useState, type DragEvent } from "react"
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist"
import Link from "next/link"
import { ArrowLeft, Download, RotateCcw, RotateCw, Upload } from "lucide-react"
import { PdfPreview } from "@/components/shared/PdfPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getPdfjs } from "@/lib/pdfjs"

function Thumbnail({ doc, index, rotation }: { doc: PDFDocumentProxy; index: number; rotation: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let cancelled = false
    let task: RenderTask | undefined
    const element = canvas.current
    void (async () => {
      try {
        const page = await doc.getPage(index + 1)
        if (cancelled || !element) return
        const base = page.getViewport({ scale: 1, rotation: (page.rotate + rotation + 360) % 360 })
        const viewport = page.getViewport({ scale: 200 / base.width, rotation: (page.rotate + rotation + 360) % 360 })
        element.width = Math.ceil(viewport.width * 2); element.height = Math.ceil(viewport.height * 2)
        const context = element.getContext("2d")
        if (!context) return
        task = page.render({ canvas: element, canvasContext: context, viewport, transform: [2, 0, 0, 2, 0, 0] })
        await task.promise
      } catch { /* Cancellation is expected when changing pages or leaving. */ }
    })()
    return () => { cancelled = true; task?.cancel() }
  }, [doc, index, rotation])
  return <canvas ref={canvas} className="mx-auto h-auto max-h-64 w-auto max-w-full bg-white shadow-sm" aria-hidden />
}

export function RotatePdfTool() {
  const { t, language } = useTranslations()
  const [file, setFile] = useState<File | null>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [rotations, setRotations] = useState<number[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [output, setOutput] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const request = useRef(0)
  const id = useId()
  useEffect(() => () => { request.current++ }, [])
  useEffect(() => () => { if (output) URL.revokeObjectURL(output) }, [output])
  useEffect(() => () => { if (doc) void doc.loadingTask.destroy() }, [doc])
  const number = (value: number) => localizeNumber(value, language)
  const pageText = (index: number) => t("rotatePdf.page").replace("{page}", number(index + 1))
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
        if (!loaded.numPages) throw new Error("Empty document")
        if (token !== request.current) { await loading.destroy(); return }
        setDoc(loaded); setFile(next); setRotations(Array(loaded.numPages).fill(0)); setSelected([]); setOutput(null)
      } catch (cause) { await loading.destroy(); throw cause }
    } catch { if (token === request.current) setError(t("mergePdf.readError").replace("{file}", next.name)) }
    finally { if (token === request.current) setBusy(false); if (input.current) input.current.value = "" }
  }
  function reset() { request.current++; setDoc(null); setFile(null); setRotations([]); setSelected([]); setOutput(null); setError(""); setBusy(false) }
  function rotate(indices: number[], amount: number) {
    setRotations(previous => previous.map((angle, index) => indices.includes(index) ? (angle + amount + 360) % 360 : angle))
    setOutput(null)
  }
  async function exportPdf() {
    if (!file || busy) return
    const token = ++request.current
    setBusy(true); setError("")
    try {
      const { PDFDocument, degrees } = await import("pdf-lib")
      const pdf = await PDFDocument.load(await file.arrayBuffer())
      pdf.getPages().forEach((page, index) => page.setRotation(degrees((page.getRotation().angle + rotations[index]) % 360)))
      const bytes = await pdf.save()
      if (token === request.current) setOutput(URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" })))
    } catch { if (token === request.current) setError(t("splitPdf.saveError")) }
    finally { if (token === request.current) setBusy(false) }
  }
  function drop(event: DragEvent) { event.preventDefault(); setDragging(false); if (event.dataTransfer.files.length === 1) void upload(event.dataTransfer.files[0]); else setError(t("mergePdf.invalid")) }
  return <main className="mx-auto flex w-full max-w-5xl flex-col gap-6">
    <header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t("rotatePdf.name")}</h1></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6">
      <div onDragOver={event => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={drop} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center ${dragging ? "border-primary bg-accent" : "border-border"}`}><Upload className="size-8 text-brand" aria-hidden /><label htmlFor={id}>{t("splitPdf.upload")}</label><input ref={input} id={id} type="file" accept=".pdf,application/pdf" className="sr-only" disabled={busy} onChange={event => { const next = event.currentTarget.files?.[0]; if (next) void upload(next) }} /><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{t("splitPdf.replace")}</Button><p className="text-xs text-muted-foreground">{t("mergePdf.privacy")}</p></div>
      {busy && <p role="status">{t("rotatePdf.processing")}</p>}{error && <p role="alert" className="text-destructive">{error}</p>}
      {file && doc && <>
        <div className="flex flex-wrap items-center gap-3"><p className="min-w-0 flex-1 break-all text-sm">{file.name} · {number(Number((file.size / 1024).toFixed(1)))} KB · {t("splitPdf.pages")}: {number(doc.numPages)}</p><Button type="button" variant="outline" disabled={busy} onClick={reset}>{t("splitPdf.remove")}</Button></div>
        <div className="flex flex-wrap items-center gap-2"><Button type="button" variant="outline" onClick={() => setSelected(rotations.map((_, i) => i))}>{t("rotatePdf.selectAll")}</Button><Button type="button" variant="outline" onClick={() => setSelected([])}>{t("rotatePdf.deselect")}</Button><Button type="button" variant="outline" onClick={() => setSelected(rotations.map((_, i) => i).filter(i => i % 2 === 0))}>{t("rotatePdf.odd")}</Button><Button type="button" variant="outline" onClick={() => setSelected(rotations.map((_, i) => i).filter(i => i % 2 === 1))}>{t("rotatePdf.even")}</Button><span className="text-sm text-muted-foreground">{t("rotatePdf.selected").replace("{count}", number(selected.length))}</span></div>
        <div className="flex gap-2"><Button type="button" variant="outline" disabled={!selected.length || busy} onClick={() => rotate(selected, -90)}><RotateCcw aria-hidden />{t("rotatePdf.left")}</Button><Button type="button" variant="outline" disabled={!selected.length || busy} onClick={() => rotate(selected, 90)}><RotateCw aria-hidden />{t("rotatePdf.right")}</Button></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{rotations.map((angle, index) => <article key={index} className="space-y-3 rounded-lg border border-border bg-background p-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={selected.includes(index)} onChange={event => setSelected(previous => event.target.checked ? [...previous, index] : previous.filter(value => value !== index))} aria-label={t("rotatePdf.selectPage").replace("{page}", number(index + 1))} />{pageText(index)}</label><div className="flex min-h-32 items-center justify-center overflow-hidden"><Thumbnail doc={doc} index={index} rotation={angle} /></div><div className="flex justify-center gap-2"><Button type="button" variant="outline" size="icon" disabled={busy} aria-label={`${t("rotatePdf.left")} ${pageText(index)}`} onClick={() => rotate([index], -90)}><RotateCcw aria-hidden /></Button><Button type="button" variant="outline" size="icon" disabled={busy} aria-label={`${t("rotatePdf.right")} ${pageText(index)}`} onClick={() => rotate([index], 90)}><RotateCw aria-hidden /></Button></div></article>)}</div>
        <div className="flex flex-wrap gap-2"><Button type="button" disabled={busy} onClick={() => void exportPdf()}>{t("rotatePdf.name")}</Button>{output && <Button render={<a href={output} download="document_rotated.pdf" />}><Download aria-hidden />{t("mergePdf.download")}</Button>}</div>
        <PdfPreview source={output ?? file} title={output ? t("rotatePdf.result") : file.name} />
      </>}
    </section>
  </main>
}

"use client"

import { useEffect, useId, useRef, useState, type DragEvent, type PointerEvent } from "react"
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Download, GripVertical, Upload } from "lucide-react"
import { PdfPreviewTabs } from "@/components/shared/PdfPreviewTabs"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getPdfjs } from "@/lib/pdfjs"
import { reorderPdfPages } from "@/lib/reorder-pdf-pages"

function Thumbnail({ doc, index }: { doc: PDFDocumentProxy; index: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(false)
  const [failed, setFailed] = useState(false)
  const { t } = useTranslations()
  useEffect(() => {
    const node = canvas.current
    if (!node) return
    const observer = new IntersectionObserver(entries => setVisible(entries.some(entry => entry.isIntersecting)), { rootMargin: "500px" })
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
    return () => { cancelled = true; task?.cancel(); if (element) { element.width = 0; element.height = 0 } }
  }, [doc, index, visible])
  return <><canvas ref={canvas} className="mx-auto max-h-48 w-auto max-w-full bg-white shadow-sm" aria-hidden />{failed && <span className="text-xs text-destructive">{t("pdfPreview.pageError")}</span>}</>
}

export function ReorderPdfPagesTool() {
  const { t, language } = useTranslations()
  const [file, setFile] = useState<File | null>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [order, setOrder] = useState<number[]>([])
  const [output, setOutput] = useState<string | null>(null)
  const [active, setActive] = useState("input")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [draggingFile, setDraggingFile] = useState(false)
  const [dragged, setDragged] = useState<number | null>(null)
  const [target, setTarget] = useState<number | null>(null)
  const touchDrag = useRef<{ from: number; target: number } | null>(null)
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
        setDoc(loaded); setFile(next); setOrder(Array.from({ length: loaded.numPages }, (_, i) => i)); setOutput(null); setActive("input")
      } catch (cause) { await loading.destroy(); throw cause }
    } catch { if (token === request.current) setError(t("mergePdf.readError").replace("{file}", next.name)) }
    finally { if (token === request.current) setBusy(false); if (input.current) input.current.value = "" }
  }
  function reset() { request.current++; touchDrag.current = null; setDoc(null); setFile(null); setOrder([]); setOutput(null); setActive("input"); setDragged(null); setTarget(null); setError(""); setBusy(false); if (input.current) input.current.value = "" }
  function move(from: number, to: number) {
    if (busy || from === to || from < 0 || to < 0 || from >= order.length || to >= order.length) return
    const next = [...order]; const [item] = next.splice(from, 1); next.splice(to, 0, item)
    setOrder(next); setOutput(null); setActive("input"); setError("")
  }
  function dropFile(event: DragEvent) { event.preventDefault(); setDraggingFile(false); if (busy) return; if (event.dataTransfer.files.length === 1) void upload(event.dataTransfer.files[0]); else setError(t("mergePdf.invalid")) }
  function touchStart(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (event.pointerType !== "touch" || busy) return
    event.currentTarget.setPointerCapture(event.pointerId)
    touchDrag.current = { from: index, target: index }; setDragged(index); setTarget(index)
  }
  function touchMove(event: PointerEvent<HTMLButtonElement>) {
    if (!touchDrag.current) return
    const node = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-page-position]")
    if (node) { const index = Number(node.dataset.pagePosition); if (Number.isInteger(index)) { touchDrag.current.target = index; setTarget(index) } }
    if (event.clientY < 60) window.scrollBy(0, -15)
    else if (event.clientY > window.innerHeight - 60) window.scrollBy(0, 15)
  }
  function touchEnd(cancelled: boolean) {
    if (!touchDrag.current) return
    if (!cancelled) move(touchDrag.current.from, touchDrag.current.target)
    touchDrag.current = null; setDragged(null); setTarget(null)
  }
  async function reorder() {
    if (!file || !order.length || busy) return
    const token = ++request.current
    setBusy(true); setError(""); setOutput(null)
    try {
      const bytes = await reorderPdfPages(file, order)
      if (token === request.current) { setOutput(URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }))); setActive("output") }
    } catch { if (token === request.current) setError(t("reorderPdf.error")) }
    finally { if (token === request.current) setBusy(false) }
  }
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-6"><header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t("reorderPdf.name")}</h1><p className="text-sm text-muted-foreground">{t("reorderPdf.description")}</p></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"><div onDragOver={event => { event.preventDefault(); if (!busy && event.dataTransfer.types.includes("Files")) setDraggingFile(true) }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDraggingFile(false) }} onDrop={dropFile} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center ${draggingFile ? "border-primary bg-accent" : "border-border"}`}><Upload className="size-8 text-brand" aria-hidden /><label htmlFor={id}>{t("splitPdf.upload")}</label><input ref={input} id={id} type="file" accept=".pdf,application/pdf" disabled={busy} className="sr-only" onChange={event => { const next = event.currentTarget.files?.[0]; if (next) void upload(next) }} /><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{t("splitPdf.replace")}</Button><p className="text-xs text-muted-foreground">{t("mergePdf.privacy")}</p></div>
      {busy && <p role="status">{t("rotatePdf.processing")}</p>}{error && <p role="alert" className="text-destructive">{error}</p>}
      {file && doc && <><div className="flex flex-wrap items-center gap-3"><p className="min-w-0 flex-1 break-all text-sm">{file.name} · {number(Number((file.size / 1024).toFixed(1)))} KB · {t("splitPdf.pages")}: {number(doc.numPages)}</p><Button type="button" variant="outline" disabled={busy} onClick={reset}>{t("splitPdf.remove")}</Button></div><div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-4"><p className="text-sm text-muted-foreground">{t("reorderPdf.hint")}</p><ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">{order.map((pageIndex, index) => <li key={pageIndex} data-page-position={index} draggable={!busy} onDragStart={event => { setDragged(index); event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", String(index)) }} onDragOver={event => { if (event.dataTransfer.types.includes("text/plain")) { event.preventDefault(); setTarget(index) } }} onDrop={event => { event.preventDefault(); event.stopPropagation(); if (dragged !== null) move(dragged, index); setDragged(null); setTarget(null) }} onDragEnd={() => { setDragged(null); setTarget(null) }} className={`space-y-2 rounded-lg border-2 bg-background p-3 ${target === index && dragged !== index ? "border-primary bg-accent" : "border-border"}`}><p className="text-sm font-medium">{t("reorderPdf.position").replace("{position}", number(index + 1)).replace("{page}", number(pageIndex + 1))}</p><div className="flex h-48 items-center justify-center overflow-hidden"><Thumbnail key={file.name + file.lastModified} doc={doc} index={pageIndex} /></div><div className="flex justify-center gap-1"><Button type="button" variant="outline" size="icon" disabled={busy || index === 0} aria-label={t("reorderPdf.left").replace("{page}", number(pageIndex + 1))} onClick={() => move(index, index - 1)}><ArrowLeft aria-hidden /></Button><button type="button" disabled={busy} aria-label={t("reorderPdf.drag").replace("{page}", number(pageIndex + 1))} onPointerDown={event => touchStart(event, index)} onPointerMove={touchMove} onPointerUp={() => touchEnd(false)} onPointerCancel={() => touchEnd(true)} className="flex size-10 touch-none items-center justify-center rounded-md border border-input text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><GripVertical aria-hidden /></button><Button type="button" variant="outline" size="icon" disabled={busy || index === order.length - 1} aria-label={t("reorderPdf.right").replace("{page}", number(pageIndex + 1))} onClick={() => move(index, index + 1)}><ArrowRight aria-hidden /></Button></div></li>)}</ol><div className="flex flex-wrap gap-2"><Button type="button" disabled={busy} onClick={() => void reorder()}>{t("reorderPdf.reorder")}</Button>{output && <Button render={<a href={output} download="reordered-document.pdf" />}><Download aria-hidden />{t("mergePdf.download")}</Button>}{output && <Button type="button" variant="outline" onClick={reset}>{t("mergePdf.new")}</Button>}</div></div><PdfPreviewTabs activeId={active} onSelect={setActive} documents={[{ id: "input", label: file.name, source: file }, ...(output ? [{ id: "output", label: t("reorderPdf.result"), source: output }] : [])]} /></div></>}
    </section></main>
}

"use client"

import { useCallback, useEffect, useId, useRef, useState, type DragEvent, type PointerEvent as ReactPointerEvent } from "react"
import type { PDFDocumentProxy } from "pdfjs-dist"
import Link from "next/link"
import { ArrowLeft, Download, PenLine, Plus, Type, Upload, X } from "lucide-react"
import { PdfPreview } from "@/components/shared/PdfPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getPdfjs } from "@/lib/pdfjs"
import { applySignatureToPdf, dataUrlToUint8Array, type PageSize, type SignaturePlacement } from "@/lib/sign-pdf"

type Mode = "type" | "draw"
type DragState =
  | { kind: "move"; id: string; startX: number; startY: number; originX: number; originY: number; boxW: number; boxH: number }
  | { kind: "resize"; id: string; startX: number; startY: number; originW: number; originH: number; originX: number; originY: number; boxW: number; boxH: number; aspect: number }

const FONTS = [
  { id: "cursive", label: "Cursive", css: "'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', cursive" },
  { id: "serif", label: "Serif", css: "Georgia, 'Times New Roman', serif" },
  { id: "sans", label: "Sans", css: "'Trebuchet MS', Arial, sans-serif" },
  { id: "mono", label: "Mono", css: "'Courier New', Courier, monospace" },
]

const COLORS = ["#111827", "#1d4ed8", "#b91c1c", "#166534"]

function clamp(v: number, min: number, max: number) { return Math.min(Math.max(v, min), max) }

function makeId() { return Math.random().toString(36).slice(2, 10) }

async function renderTypedSignature(text: string, fontCss: string, color: string): Promise<string | null> {
  const trimmed = text.trim()
  if (!trimmed) return null
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")
  if (!ctx) return null
  const fontSize = 96
  ctx.font = `${fontSize}px ${fontCss}`
  const metrics = ctx.measureText(trimmed)
  const pad = 24
  const w = Math.ceil(metrics.width + pad * 2)
  const h = Math.ceil(fontSize * 1.6 + pad * 2)
  canvas.width = Math.max(w, 120)
  canvas.height = Math.max(h, 80)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.font = `${fontSize}px ${fontCss}`
  ctx.fillStyle = color
  ctx.textBaseline = "middle"
  ctx.textAlign = "center"
  ctx.fillText(trimmed, canvas.width / 2, canvas.height / 2)
  return canvas.toDataURL("image/png")
}

export function SignPdfTool() {
  const { t, language } = useTranslations()
  const n = (value: number) => localizeNumber(value, language)

  const [file, setFile] = useState<File | null>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [pageSizes, setPageSizes] = useState<Record<number, PageSize>>({})
  const [busy, setBusy] = useState(false)
  const [loadingDoc, setLoadingDoc] = useState(false)
  const [error, setError] = useState("")
  const [draggingFile, setDraggingFile] = useState(false)
  const [activePage, setActivePage] = useState(0)
  const [placements, setPlacements] = useState<(SignaturePlacement & { dataUrl: string })[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const outputUrlRef = useRef<string | null>(null)
  useEffect(() => { outputUrlRef.current = outputUrl }, [outputUrl])

  // signature creation
  const [mode, setMode] = useState<Mode>("type")
  const [typedName, setTypedName] = useState("")
  const [fontId, setFontId] = useState(FONTS[0].id)
  const [sigColor, setSigColor] = useState(COLORS[0])
  const [typedPreview, setTypedPreview] = useState<string | null>(null)

  // draw state
  const drawCanvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasDrawing, setHasDrawing] = useState(false)
  const [drawColor, setDrawColor] = useState("#111827")
  const [strokeWidth, setStrokeWidth] = useState(2.5)
  const strokesRef = useRef<Array<{ color: string; width: number; points: Array<{ x: number; y: number }> }>>([])
  const currentStrokeRef = useRef<{ color: string; width: number; points: Array<{ x: number; y: number }> } | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const pageWrapRefs = useRef(new Map<number, HTMLDivElement>())
  const dragRef = useRef<DragState | null>(null)

  // cleanup
  useEffect(() => () => { if (doc) void doc.loadingTask.destroy() }, [doc])
  useEffect(() => () => { if (outputUrl) URL.revokeObjectURL(outputUrl) }, [outputUrl])

  // typed signature preview
  useEffect(() => {
    let cancelled = false
    const font = FONTS.find((f) => f.id === fontId) ?? FONTS[0]
    void renderTypedSignature(typedName, font.css, sigColor).then((url) => {
      if (!cancelled) setTypedPreview(url)
    })
    return () => { cancelled = true }
  }, [typedName, fontId, sigColor])


  const resetAll = useCallback(() => {
    setFile(null)
    setDoc(null)
    setPageSizes({})
    setPlacements([])
    setSelectedId(null)
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current)
    setOutputUrl(null)
    setError("")
    setActivePage(0)
    setTypedName("")
    setHasDrawing(false)
    strokesRef.current = []
    currentStrokeRef.current = null
    signatureImagesRef.current.clear()
    const c = drawCanvasRef.current
    if (c) { const ctx = c.getContext("2d"); ctx?.clearRect(0, 0, c.width, c.height) }
    if (inputRef.current) inputRef.current.value = ""
  }, [])

  async function loadPdf(next: File) {
    setError("")
    const name = next.name.toLowerCase()
    if (!name.endsWith(".pdf") || (next.type && next.type !== "application/pdf")) {
      setError(t("signPdf.invalid"))
      return
    }
    setLoadingDoc(true)
    try {
      const pdfjs = await getPdfjs()
      const bytes = new Uint8Array(await next.arrayBuffer())
      const loading = pdfjs.getDocument({ data: bytes })
      const loaded = await loading.promise
      const sizes: Record<number, PageSize> = {}
      for (let i = 1; i <= loaded.numPages; i++) {
        const page = await loaded.getPage(i)
        const vp = page.getViewport({ scale: 1 })
        sizes[i - 1] = { width: vp.width, height: vp.height }
      }
      setDoc(loaded)
      setFile(next)
      setPageSizes(sizes)
      setPlacements([])
      signatureImagesRef.current.clear()
      setSelectedId(null)
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current)
      setOutputUrl(null)
        setActivePage(0)
    } catch {
      setError(t("signPdf.readError"))
    } finally {
      setLoadingDoc(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  function onDrop(event: DragEvent) {
    event.preventDefault()
    setDraggingFile(false)
    const f = event.dataTransfer.files[0]
    if (f) void loadPdf(f)
  }

  // ---- drawing ----
  function redrawStrokes() {
    const canvas = drawCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const draw = (stroke: { color: string; width: number; points: Array<{ x: number; y: number }> }) => {
      if (stroke.points.length < 2) return
      ctx.strokeStyle = stroke.color
      ctx.lineWidth = stroke.width
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.beginPath()
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y)
      for (let i = 1; i < stroke.points.length; i++) ctx.lineTo(stroke.points[i].x, stroke.points[i].y)
      ctx.stroke()
    }
    for (const s of strokesRef.current) draw(s)
    if (currentStrokeRef.current) draw(currentStrokeRef.current)
  }

  function pointFromEvent(e: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = drawCanvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  function onDrawPointerDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    e.preventDefault()
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    setIsDrawing(true)
    currentStrokeRef.current = { color: drawColor, width: strokeWidth, points: [pointFromEvent(e)] }
    redrawStrokes()
  }
  function onDrawPointerMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!isDrawing || !currentStrokeRef.current) return
    currentStrokeRef.current.points.push(pointFromEvent(e))
    redrawStrokes()
  }
  function onDrawPointerUp() {
    if (currentStrokeRef.current && currentStrokeRef.current.points.length > 1) {
      strokesRef.current = [...strokesRef.current, currentStrokeRef.current]
      setHasDrawing(true)
    }
    currentStrokeRef.current = null
    setIsDrawing(false)
    redrawStrokes()
  }
  function clearDrawing() {
    strokesRef.current = []
    currentStrokeRef.current = null
    setHasDrawing(false)
    redrawStrokes()
  }
  function undoDrawing() {
    strokesRef.current = strokesRef.current.slice(0, -1)
    setHasDrawing(strokesRef.current.length > 0)
    redrawStrokes()
  }
  function getDrawnSignature(): string | null {
    const canvas = drawCanvasRef.current
    if (!canvas || strokesRef.current.length === 0) return null
    // trim transparent bounds
    const ctx = canvas.getContext("2d")
    if (!ctx) return null
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let minX = canvas.width, minY = canvas.height, maxX = 0, maxY = 0
    let found = false
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const a = data[(y * canvas.width + x) * 4 + 3]
        if (a > 10) { found = true; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y }
      }
    }
    if (!found) return null
    const pad = 10
    minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad)
    maxX = Math.min(canvas.width, maxX + pad); maxY = Math.min(canvas.height, maxY + pad)
    const w = maxX - minX; const h = maxY - minY
    const out = document.createElement("canvas")
    out.width = w; out.height = h
    const octx = out.getContext("2d")
    if (!octx) return null
    octx.drawImage(canvas, minX, minY, w, h, 0, 0, w, h)
    return out.toDataURL("image/png")
  }

  function currentSignatureDataUrl(): string | null {
    if (mode === "type") return typedPreview
    return getDrawnSignature()
  }

  function addSignature() {
    const dataUrl = currentSignatureDataUrl()
    if (!dataUrl || !doc) { setError(t("signPdf.noSignature")); return }
    setError("")
    // measure signature aspect
    const img = new window.Image()
    img.onload = () => {
      const page = pageSizes[activePage]
      if (!page) return
      const aspect = img.width / img.height || 2
      const widthRatio = 0.32
      const widthPts = widthRatio * page.width
      const heightPts = widthPts / aspect
      const heightRatio = heightPts / page.height
      const placement: SignaturePlacement & { dataUrl: string } = {
        id: makeId(),
        pageIndex: activePage,
        x: clamp(0.5 - widthRatio / 2, 0.02, 0.98 - widthRatio),
        y: clamp(0.72 - heightRatio / 2, 0.02, 0.98 - heightRatio),
        width: widthRatio,
        height: Math.min(heightRatio, 0.3),
        dataUrl,
      }
      signatureImagesRef.current.set(placement.id, dataUrl)
      setPlacements((prev) => [...prev, placement])
      setSelectedId(placement.id)
    }
    img.src = dataUrl
  }

  const signatureImagesRef = useRef(new Map<string, string>())

  function removePlacement(pid: string) {
    setPlacements((prev) => prev.filter((p) => p.id !== pid))
    signatureImagesRef.current.delete(pid)
    if (selectedId === pid) setSelectedId(null)
  }

  // ---- drag / resize ----
  function getPageBox(pageIndex: number) {
    const el = pageWrapRefs.current.get(pageIndex)
    if (!el) return null
    const rect = el.getBoundingClientRect()
    return { w: rect.width, h: rect.height }
  }

  function onPlacementPointerDown(e: ReactPointerEvent, p: SignaturePlacement, kind: "move" | "resize") {
    e.preventDefault()
    e.stopPropagation()
    const box = getPageBox(p.pageIndex)
    if (!box) return
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    setSelectedId(p.id)
    setActivePage(p.pageIndex)
    if (kind === "move") {
      dragRef.current = { kind: "move", id: p.id, startX: e.clientX, startY: e.clientY, originX: p.x, originY: p.y, boxW: box.w, boxH: box.h }
    } else {
      const aspect = (p.width * box.w) / (p.height * box.h || 1) || 2
      dragRef.current = { kind: "resize", id: p.id, startX: e.clientX, startY: e.clientY, originW: p.width, originH: p.height, originX: p.x, originY: p.y, boxW: box.w, boxH: box.h, aspect }
    }
  }

  function onPlacementPointerMove(e: ReactPointerEvent) {
    const drag = dragRef.current
    if (!drag) return
    const dx = (e.clientX - drag.startX) / drag.boxW
    const dy = (e.clientY - drag.startY) / drag.boxH
    setPlacements((prev) => prev.map((p) => {
      if (p.id !== drag.id) return p
      if (drag.kind === "move") {
        const nx = clamp(drag.originX + dx, 0, 1 - p.width)
        const ny = clamp(drag.originY + dy, 0, 1 - p.height)
        return { ...p, x: nx, y: ny }
      } else {
        // resize keeping aspect ratio based on pixel aspect
        let newW = clamp(drag.originW + dx, 0.05, 1 - p.x)
        // derive height from aspect in pixels: newW*boxW / (newH*boxH) = aspect => newH = newW*boxW/(aspect*boxH)
        let newH = (newW * drag.boxW) / (drag.aspect * drag.boxH)
        if (p.y + newH > 1) { newH = 1 - p.y; newW = (newH * drag.aspect * drag.boxH) / drag.boxW }
        if (newH < 0.03) { newH = 0.03; newW = (newH * drag.aspect * drag.boxH) / drag.boxW }
        return { ...p, width: newW, height: newH }
      }
    }))
  }
  function onPlacementPointerUp() { dragRef.current = null }

  // ---- apply ----
  async function signPdf() {
    if (!file || placements.length === 0) return
    setBusy(true)
    setError("")
    try {
      const pdfBytes = new Uint8Array(await file.arrayBuffer())
      // group by signature image
      const byImage = new Map<string, SignaturePlacement[]>()
      for (const p of placements) {
        const arr = byImage.get(p.dataUrl) ?? []
        arr.push(p)
        byImage.set(p.dataUrl, arr)
      }
      let current: Uint8Array = new Uint8Array(pdfBytes)
      for (const [dataUrl, pls] of byImage) {
        const pngBytes = dataUrlToUint8Array(dataUrl)
        current = new Uint8Array(await applySignatureToPdf(current, pngBytes, pls, pageSizes))
      }
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current)
      const out = new Uint8Array(current)
      const url = URL.createObjectURL(new Blob([out as unknown as BlobPart], { type: "application/pdf" }))
      setOutputUrl(url)
    } catch (e) {
      console.error(e)
      setError(t("signPdf.error"))
    } finally {
      setBusy(false)
    }
  }

  const canSign = !!file && placements.length > 0 && !busy && !loadingDoc

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="space-y-3">
        <Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring">
          <ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}
        </Link>
        <h1 className="text-2xl font-semibold">{t("signPdf.name")}</h1>
        <p className="text-sm text-muted-foreground">{t("signPdf.description")}</p>
      </header>

      {!file && (
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setDraggingFile(true) }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDraggingFile(false) }}
            onDrop={onDrop}
            className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-10 text-center ${draggingFile ? "border-primary bg-accent" : "border-border"}`}
          >
            <Upload className="size-10 text-brand" aria-hidden />
            <p className="text-sm font-medium">{t("signPdf.upload")}</p>
            <input ref={inputRef} id={id} type="file" accept=".pdf,application/pdf" className="sr-only" onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) void loadPdf(f) }} />
            <Button type="button" onClick={() => inputRef.current?.click()} disabled={loadingDoc}>{t("splitPdf.replace")}</Button>
            <p className="text-xs text-muted-foreground">{t("signPdf.privacy")}</p>
            {loadingDoc && <p role="status" className="text-sm text-muted-foreground">{t("pdfPreview.loading")}</p>}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </div>
        </section>
      )}

      {file && doc && (
        <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <p className="min-w-0 flex-1 break-all text-sm">
              <span className="font-medium">{file.name}</span>
              <span className="text-muted-foreground"> · {n(Number((file.size / 1024).toFixed(1)))} KB · {n(doc.numPages)} {t("splitPdf.pages")}</span>
            </p>
            <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={busy || loadingDoc}>{t("signPdf.replace")}</Button>
            <input ref={inputRef} type="file" accept=".pdf,application/pdf" className="sr-only" onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) void loadPdf(f) }} />
            <Button type="button" variant="outline" onClick={resetAll} disabled={busy}>{t("signPdf.remove")}</Button>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
            {/* Left panel: signature creation */}
            <div className="space-y-4 rounded-xl border border-border bg-background p-4">
              <div className="flex gap-1 rounded-lg bg-muted p-1">
                <button type="button" onClick={() => setMode("type")} className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${mode === "type" ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground"}`}>
                  <Type className="size-4" aria-hidden />{t("signPdf.typeSignature")}
                </button>
                <button type="button" onClick={() => setMode("draw")} className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${mode === "draw" ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground"}`}>
                  <PenLine className="size-4" aria-hidden />{t("signPdf.drawSignature")}
                </button>
              </div>

              {mode === "type" && (
                <div className="space-y-3">
                  <label className="block space-y-1 text-sm">
                    <span className="font-medium">{t("signPdf.typePlaceholder")}</span>
                    <input className="w-full rounded-md border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-ring" value={typedName} onChange={(e) => setTypedName(e.target.value)} placeholder={t("signPdf.typePlaceholder")} maxLength={60} />
                  </label>
                  <div className="space-y-1">
                    <span className="block text-sm font-medium">{t("signPdf.font")}</span>
                    <div className="grid grid-cols-2 gap-2">
                      {FONTS.map((f) => (
                        <button key={f.id} type="button" onClick={() => setFontId(f.id)} className={`rounded-md border px-2 py-2 text-sm ${fontId === f.id ? "border-primary bg-accent text-accent-foreground" : "border-border bg-surface"}`} style={{ fontFamily: f.css }}>
                          {typedName.trim() || f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-sm font-medium">{t("signPdf.color")}</span>
                    <div className="flex gap-2">
                      {COLORS.map((c) => (
                        <button key={c} type="button" aria-label={c} onClick={() => setSigColor(c)} className={`size-8 rounded-full border-2 ${sigColor === c ? "border-primary ring-2 ring-primary/30" : "border-border"}`} style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-sm font-medium">{t("signPdf.previewLabel")}</span>
                    <div className="flex min-h-24 items-center justify-center rounded-lg border border-dashed border-border bg-white p-3">
                      {typedPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element -- data URL preview, next/image not beneficial
                        <img src={typedPreview} alt={t("signPdf.previewLabel")} className="max-h-20 max-w-full object-contain" />
                      ) : <span className="text-sm text-muted-foreground">{t("signPdf.typePlaceholder")}</span>}
                    </div>
                  </div>
                </div>
              )}

              {mode === "draw" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="block text-sm font-medium">{t("signPdf.drawSignature")}</span>
                    <div className="rounded-lg border border-border bg-white">
                      <canvas
                        ref={drawCanvasRef}
                        width={600}
                        height={240}
                        className="h-40 w-full touch-none cursor-crosshair rounded-lg"
                        onPointerDown={onDrawPointerDown}
                        onPointerMove={onDrawPointerMove}
                        onPointerUp={onDrawPointerUp}
                        onPointerLeave={onDrawPointerUp}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-sm">
                      <span>{t("signPdf.penColor")}</span>
                      <div className="flex gap-1.5">
                        {COLORS.map((c) => (
                          <button key={c} type="button" aria-label={c} onClick={() => setDrawColor(c)} className={`size-7 rounded-full border-2 ${drawColor === c ? "border-primary ring-2 ring-primary/30" : "border-border"}`} style={{ backgroundColor: c }} />
                        ))}
                      </div>
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <span>{t("signPdf.thickness")}</span>
                      <input type="range" min={1} max={6} step={0.5} value={strokeWidth} onChange={(e) => setStrokeWidth(Number(e.target.value))} className="w-24 accent-primary" />
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={undoDrawing} disabled={!hasDrawing}>{t("signPdf.undo")}</Button>
                    <Button type="button" variant="outline" size="sm" onClick={clearDrawing} disabled={!hasDrawing}>{t("signPdf.clear")}</Button>
                  </div>
                </div>
              )}

              <div className="space-y-2 border-t border-border pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-sm font-medium" htmlFor={`${id}-page`}>{t("signPdf.pageLabel")}</label>
                  <select id={`${id}-page`} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm" value={activePage} onChange={(e) => setActivePage(Number(e.target.value))}>
                    {Array.from({ length: doc.numPages }, (_, i) => (
                      <option key={i} value={i}>{t("signPdf.page").replace("{page}", n(i + 1))}</option>
                    ))}
                  </select>
                </div>
                <Button type="button" className="w-full" onClick={addSignature}>
                  <Plus className="size-4" aria-hidden />{t("signPdf.addSignature")}
                </Button>
                <p className="text-xs text-muted-foreground">{t("signPdf.hint")}</p>
              </div>

              <div className="space-y-2 border-t border-border pt-4">
                <p className="text-sm font-medium">{t("signPdf.placements")} ({n(placements.length)})</p>
                {placements.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t("signPdf.noPlacements")}</p>
                ) : (
                  <ul className="space-y-2">
                    {placements.map((p, idx) => (
                      <li key={p.id} className={`flex items-center gap-2 rounded-md border px-2 py-1.5 text-sm ${selectedId === p.id ? "border-primary bg-accent" : "border-border"}`}>
                        <button type="button" className="min-w-0 flex-1 truncate text-left" onClick={() => { setSelectedId(p.id); setActivePage(p.pageIndex) }}>
                          {n(idx + 1)}. {t("signPdf.page").replace("{page}", n(p.pageIndex + 1))}
                        </button>
                        <button type="button" className="rounded p-1 text-muted-foreground hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring" aria-label={t("signPdf.removePlacement")} onClick={() => removePlacement(p.id)}>
                          <X className="size-4" aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                <Button type="button" onClick={() => void signPdf()} disabled={!canSign}>
                  <PenLine className="size-4" aria-hidden />{busy ? t("signPdf.processing") : t("signPdf.signButton")}
                </Button>
                {outputUrl && (
                  <Button render={<a href={outputUrl} download="signed-document.pdf" />}>
                    <Download aria-hidden />{t("signPdf.download")}
                  </Button>
                )}
                {outputUrl && (
                  <Button type="button" variant="outline" onClick={resetAll}>{t("signPdf.startOver")}</Button>
                )}
              </div>
            </div>

            {/* Right panel: PDF pages with overlays */}
            <div className="space-y-3">
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <p className="mb-3 text-sm font-medium text-muted-foreground">{file.name}</p>
                <div className="max-h-[75vh] overflow-auto">
                  <div className="mx-auto flex w-fit flex-col items-center gap-4">
                    {Array.from({ length: doc.numPages }, (_, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 px-1">
                          <span className="text-xs text-muted-foreground">{t("signPdf.page").replace("{page}", n(i + 1))}</span>
                        </div>
                        <div
                          ref={(node) => { if (node) pageWrapRefs.current.set(i, node); else pageWrapRefs.current.delete(i) }}
                          className={`relative mx-auto overflow-hidden rounded-sm border bg-white shadow-sm ${activePage === i ? "border-primary ring-2 ring-primary/20" : "border-border"}`}
                          style={pageSizes[i] ? { width: "min(100%, 720px)", aspectRatio: `${pageSizes[i].width} / ${pageSizes[i].height}` } : { width: "min(100%, 420px)", aspectRatio: "1 / 1.414" }}
                          onPointerDown={() => setActivePage(i)}
                        >
                          <PageCanvas doc={doc} pageNumber={i + 1} width={pageSizes[i] ? Math.min(pageSizes[i].width, 720) : 420} />
                          {/* overlays */}
                          {placements.filter((p) => p.pageIndex === i).map((p) => {
                            return (
                              <div
                                key={p.id}
                                className={`absolute cursor-move touch-none select-none ${selectedId === p.id ? "ring-2 ring-primary" : "ring-1 ring-primary/40"}`}
                                style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.width * 100}%`, height: `${p.height * 100}%`, backgroundImage: `url(${p.dataUrl})`, backgroundSize: "100% 100%", backgroundRepeat: "no-repeat" }}
                                onPointerDown={(e) => onPlacementPointerDown(e, p, "move")}
                                onPointerMove={onPlacementPointerMove}
                                onPointerUp={onPlacementPointerUp}
                                onPointerCancel={onPlacementPointerUp}
                              >
                                {selectedId === p.id && (
                                  <>
                                    <button
                                      type="button"
                                      aria-label={t("signPdf.removePlacement")}
                                      className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-destructive text-white shadow"
                                      onPointerDown={(e) => { e.stopPropagation() }}
                                      onClick={(e) => { e.stopPropagation(); removePlacement(p.id) }}
                                    >
                                      <X className="size-3" aria-hidden />
                                    </button>
                                    <div
                                      className="absolute -bottom-1.5 -right-1.5 size-4 cursor-nwse-resize rounded-sm border border-primary bg-white"
                                      onPointerDown={(e) => onPlacementPointerDown(e, p, "resize")}
                                      onPointerMove={onPlacementPointerMove}
                                      onPointerUp={onPlacementPointerUp}
                                      onPointerCancel={onPlacementPointerUp}
                                    />
                                  </>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {outputUrl && (
                <div className="space-y-2">
                  <h2 className="text-sm font-medium">{t("signPdf.result")}</h2>
                  <PdfPreview source={outputUrl} title="signed-document.pdf" height={520} />
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

function PageCanvas({ doc, pageNumber, width }: { doc: PDFDocumentProxy; pageNumber: number; width: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    if (!canvas) return
    void (async () => {
      try {
        const page = await doc.getPage(pageNumber)
        if (cancelled) return
        const base = page.getViewport({ scale: 1 })
        const scale = width / base.width
        const viewport = page.getViewport({ scale })
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = Math.floor(viewport.width * dpr)
        canvas.height = Math.floor(viewport.height * dpr)
        canvas.style.width = `${Math.floor(viewport.width)}px`
        canvas.style.height = `${Math.floor(viewport.height)}px`
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        await page.render({ canvas, canvasContext: ctx, viewport }).promise
      } catch {
        // ignore render errors
      }
    })()
    return () => { cancelled = true }
  }, [doc, pageNumber, width])
  return <canvas ref={canvasRef} className="block h-auto w-full" />
}

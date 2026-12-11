"use client"

import { useCallback, useEffect, useId, useRef, useState, type DragEvent, type PointerEvent as ReactPointerEvent } from "react"
import type { PDFDocumentProxy } from "pdfjs-dist"
import Link from "next/link"
import { ArrowLeft, Crop, Download, Upload } from "lucide-react"
import { PdfPreview } from "@/components/shared/PdfPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getPdfjs } from "@/lib/pdfjs"
import { clampCrop, cropFromMargins, cropPdf, marginsFromCrop, type CropRect, type PageSize } from "@/lib/crop-pdf"

type ApplyMode = "all" | "current" | "selected"
type DragKind = "move" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"

type DragState = {
  kind: DragKind
  startX: number
  startY: number
  origin: CropRect
  boxW: number
  boxH: number
  page: PageSize
}

function fullCrop(page: PageSize): CropRect {
  return { x: 0, y: 0, width: page.width, height: page.height }
}

function sameRect(a: CropRect, b: CropRect) {
  return Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5
}

function parsePages(input: string, total: number): number[] {
  const out = new Set<number>()
  for (const part of input.split(",")) {
    const t = part.trim()
    if (!t) continue
    const m = t.match(/^(\d+)-(\d+)$/)
    if (m) {
      let a = Number(m[1]), b = Number(m[2])
      if (a > b) [a, b] = [b, a]
      for (let i = a; i <= b; i++) if (i >= 1 && i <= total) out.add(i - 1)
    } else if (/^\d+$/.test(t)) {
      const n = Number(t)
      if (n >= 1 && n <= total) out.add(n - 1)
    }
  }
  return [...out].sort((a, b) => a - b)
}

export function CropPdfTool() {
  const { t, language } = useTranslations()
  const n = (v: number) => localizeNumber(v, language)
  const id = useId()

  const [file, setFile] = useState<File | null>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [pageSizes, setPageSizes] = useState<Record<number, PageSize>>({})
  const [activePage, setActivePage] = useState(0)
  const [crops, setCrops] = useState<Record<number, CropRect>>({})
  const [applyMode, setApplyMode] = useState<ApplyMode>("all")
  const [sameCrop, setSameCrop] = useState(true)
  const [selectedPagesInput, setSelectedPagesInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [loadingDoc, setLoadingDoc] = useState(false)
  const [error, setError] = useState("")
  const [draggingFile, setDraggingFile] = useState(false)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const dragRef = useRef<DragState | null>(null)
  const pageBoxRef = useRef<HTMLDivElement>(null)
  const outputUrlRef = useRef<string | null>(null)
  useEffect(() => { outputUrlRef.current = outputUrl }, [outputUrl])
  useEffect(() => () => { if (doc) void doc.loadingTask.destroy() }, [doc])
  useEffect(() => () => { if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current) }, [])

  const pageCount = doc?.numPages ?? 0
  const activeSize = pageSizes[activePage] ?? { width: 595, height: 842 }
  const activeCrop = crops[activePage] ?? fullCrop(activeSize)
  const margins = marginsFromCrop(activeSize, activeCrop)

  const targetPages = useCallback((): number[] => {
    if (applyMode === "current") return [activePage]
    if (applyMode === "selected") return parsePages(selectedPagesInput, pageCount)
    return Array.from({ length: pageCount }, (_, i) => i)
  }, [applyMode, activePage, selectedPagesInput, pageCount])

  function setCropForTargets(rect: CropRect) {
    const targets = sameCrop ? targetPages() : [activePage]
    setCrops((prev) => {
      const next = { ...prev }
      for (const i of targets) {
        const ps = pageSizes[i]
        if (!ps) continue
        next[i] = clampCrop(rect, ps)
      }
      return next
    })
  }

  function updateActiveCrop(rect: CropRect) {
    const clamped = clampCrop(rect, activeSize)
    if (sameCrop) {
      setCropForTargets(clamped)
    } else {
      setCrops((prev) => ({ ...prev, [activePage]: clamped }))
    }
  }

  function resetCrop() {
    if (sameCrop) {
      const targets = targetPages()
      setCrops((prev) => {
        const next = { ...prev }
        for (const i of targets) {
          const ps = pageSizes[i]
          if (ps) next[i] = fullCrop(ps)
        }
        return next
      })
    } else {
      setCrops((prev) => ({ ...prev, [activePage]: fullCrop(activeSize) }))
    }
  }

  function resetAll() {
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current)
    setFile(null); setDoc(null); setPageSizes({}); setActivePage(0); setCrops({})
    setApplyMode("all"); setSameCrop(true); setSelectedPagesInput("")
    setBusy(false); setLoadingDoc(false); setError(""); setDraggingFile(false); setOutputUrl(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  async function loadPdf(next: File) {
    setError("")
    const name = next.name.toLowerCase()
    if (!name.endsWith(".pdf") || (next.type && next.type !== "application/pdf")) { setError(t("cropPdf.invalid")); return }
    setLoadingDoc(true)
    try {
      const pdfjs = await getPdfjs()
      const bytes = new Uint8Array(await next.arrayBuffer())
      const loading = pdfjs.getDocument({ data: bytes })
      const loaded = await loading.promise
      const sizes: Record<number, PageSize> = {}
      const initialCrops: Record<number, CropRect> = {}
      for (let i = 1; i <= loaded.numPages; i++) {
        const page = await loaded.getPage(i)
        const vp = page.getViewport({ scale: 1 })
        sizes[i - 1] = { width: vp.width, height: vp.height }
        initialCrops[i - 1] = { x: 0, y: 0, width: vp.width, height: vp.height }
      }
      setDoc(loaded)
      setFile(next)
      setPageSizes(sizes)
      setCrops(initialCrops)
      setActivePage(0)
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current)
      setOutputUrl(null)
    } catch {
      setError(t("cropPdf.readError"))
    } finally {
      setLoadingDoc(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  function onDrop(e: DragEvent) { e.preventDefault(); setDraggingFile(false); const f = e.dataTransfer.files[0]; if (f) void loadPdf(f) }

  function onMarginChange(side: "top" | "right" | "bottom" | "left", value: string) {
    const v = Math.max(0, Number(value) || 0)
    const m = { ...margins, [side]: v }
    updateActiveCrop(cropFromMargins(activeSize, m))
  }

  // Drag crop rect
  function onCropPointerDown(e: ReactPointerEvent, kind: DragKind) {
    e.preventDefault(); e.stopPropagation()
    const box = pageBoxRef.current?.getBoundingClientRect()
    if (!box) return
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    dragRef.current = { kind, startX: e.clientX, startY: e.clientY, origin: activeCrop, boxW: box.width, boxH: box.height, page: activeSize }
  }
  function onCropPointerMove(e: ReactPointerEvent) {
    const d = dragRef.current
    if (!d) return
    const dx = ((e.clientX - d.startX) / d.boxW) * d.page.width
    const dy = ((e.clientY - d.startY) / d.boxH) * d.page.height
    let r = { ...d.origin }
    const min = 20
    switch (d.kind) {
      case "move": r.x = d.origin.x + dx; r.y = d.origin.y + dy; break
      case "e": r.width = d.origin.width + dx; break
      case "s": r.height = d.origin.height + dy; break
      case "w": r.x = d.origin.x + dx; r.width = d.origin.width - dx; break
      case "n": r.y = d.origin.y + dy; r.height = d.origin.height - dy; break
      case "se": r.width = d.origin.width + dx; r.height = d.origin.height + dy; break
      case "ne": r.y = d.origin.y + dy; r.height = d.origin.height - dy; r.width = d.origin.width + dx; break
      case "sw": r.x = d.origin.x + dx; r.width = d.origin.width - dx; r.height = d.origin.height + dy; break
      case "nw": r.x = d.origin.x + dx; r.y = d.origin.y + dy; r.width = d.origin.width - dx; r.height = d.origin.height - dy; break
    }
    if (r.width < min) { if (d.kind.includes("w")) r.x = d.origin.x + d.origin.width - min; r.width = min }
    if (r.height < min) { if (d.kind.includes("n")) r.y = d.origin.y + d.origin.height - min; r.height = min }
    r = clampCrop(r, d.page)
    if (r.width < min || r.height < min) return
    updateActiveCrop(r)
  }
  function onCropPointerUp() { dragRef.current = null }

  async function applyCrop() {
    if (!file) return
    setBusy(true); setError("")
    try {
      const targets = targetPages()
      if (targets.length === 0) { setError(t("cropPdf.noCrop")); setBusy(false); return }
      const toApply: Record<number, CropRect> = {}
      for (const i of targets) {
        const ps = pageSizes[i]
        if (!ps) continue
        const c = sameCrop ? clampCrop(activeCrop, ps) : (crops[i] ?? fullCrop(ps))
        if (sameRect(c, fullCrop(ps))) continue
        toApply[i] = c
      }
      if (Object.keys(toApply).length === 0) { setError(t("cropPdf.noCrop")); setBusy(false); return }
      const bytes = new Uint8Array(await file.arrayBuffer())
      const out = await cropPdf(bytes, toApply, pageSizes)
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current)
      const url = URL.createObjectURL(new Blob([new Uint8Array(out) as unknown as BlobPart], { type: "application/pdf" }))
      setOutputUrl(url)
    } catch (e) {
      console.error(e)
      setError(t("cropPdf.error"))
    } finally {
      setBusy(false)
    }
  }

  const canCrop = !!file && !busy && !loadingDoc
  const cropPx = (v: number) => Math.round(v * 10) / 10
  const control = "w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="space-y-3">
        <Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring">
          <ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}
        </Link>
        <h1 className="text-2xl font-semibold">{t("cropPdf.name")}</h1>
        <p className="text-sm text-muted-foreground">{t("cropPdf.description")}</p>
      </header>

      {!file && (
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-6">
          <div onDragOver={(e) => { e.preventDefault(); setDraggingFile(true) }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDraggingFile(false) }} onDrop={onDrop} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-10 text-center ${draggingFile ? "border-primary bg-accent" : "border-border"}`}>
            <Upload className="size-10 text-brand" aria-hidden />
            <p className="text-sm font-medium">{t("cropPdf.upload")}</p>
            <input ref={inputRef} id={id} type="file" accept=".pdf,application/pdf" className="sr-only" onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) void loadPdf(f) }} />
            <Button type="button" onClick={() => inputRef.current?.click()} disabled={loadingDoc}>{t("cropPdf.replace")}</Button>
            <p className="text-xs text-muted-foreground">{t("cropPdf.privacy")}</p>
            {loadingDoc && <p role="status" className="text-sm text-muted-foreground">{t("pdfPreview.loading")}</p>}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </div>
        </section>
      )}

      {file && doc && (
        <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <p className="min-w-0 flex-1 break-all text-sm"><span className="font-medium">{file.name}</span><span className="text-muted-foreground"> · {n(Number((file.size / 1024).toFixed(1)))} KB · {n(doc.numPages)} {t("cropPdf.pages").toLowerCase()}</span></p>
            <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={busy || loadingDoc}>{t("cropPdf.replace")}</Button>
            <input ref={inputRef} type="file" accept=".pdf,application/pdf" className="sr-only" onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) void loadPdf(f) }} />
            <Button type="button" variant="outline" onClick={resetAll} disabled={busy}>{t("cropPdf.remove")}</Button>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <div className="grid items-start gap-6 xl:grid-cols-[260px_1fr_300px]">
            {/* Thumbnails */}
            <div className="space-y-2 rounded-xl border border-border bg-background p-3">
              <p className="text-sm font-medium">{t("cropPdf.pages")}</p>
              <div className="grid max-h-[70vh] grid-cols-2 gap-2 overflow-auto pr-1 sm:grid-cols-3 xl:grid-cols-2">
                {Array.from({ length: doc.numPages }, (_, i) => (
                  <button key={i} type="button" onClick={() => setActivePage(i)} className={`rounded-lg border p-1.5 text-left ${activePage === i ? "border-primary bg-accent" : "border-border bg-surface hover:border-primary/40"}`}>
                    <div className="overflow-hidden rounded border border-border bg-white">
                      <ThumbCanvas doc={doc} pageNumber={i + 1} width={140} />
                    </div>
                    <p className="mt-1 text-center text-[11px] text-muted-foreground">{n(i + 1)}</p>
                  </button>
                ))}
              </div>
            </div>
            {/* Main preview */}
            <div className="space-y-3">
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">{t("cropPdf.page").replace("{page}", n(activePage + 1))}</p>
                  <p className="text-xs text-muted-foreground">{t("cropPdf.cropSize")}: {n(cropPx(activeCrop.width))} × {n(cropPx(activeCrop.height))} pt</p>
                </div>
                <p className="mb-3 text-xs text-muted-foreground">{t("cropPdf.previewHint")}</p>
                <div className="overflow-auto">
                  <div className="mx-auto w-fit">
                    <div
                      ref={pageBoxRef}
                      className="relative mx-auto overflow-hidden rounded-sm border border-border bg-white shadow-sm"
                      style={{ width: "min(100%, 760px)", aspectRatio: `${activeSize.width} / ${activeSize.height}` }}
                    >
                      <PageCanvas doc={doc} pageNumber={activePage + 1} width={Math.min(activeSize.width, 760)} />
                      {/* dim overlays */}
                      <CropOverlay crop={activeCrop} page={activeSize} onPointerDown={onCropPointerDown} onPointerMove={onCropPointerMove} onPointerUp={onCropPointerUp} />
                    </div>
                  </div>
                </div>
              </div>

              {outputUrl && (
                <div className="space-y-2">
                  <h2 className="text-sm font-medium">{t("cropPdf.result")}</h2>
                  <PdfPreview source={outputUrl} title="cropped-document.pdf" height={520} />
                </div>
              )}
            </div>

            {/* Settings */}
            <div className="space-y-4 rounded-xl border border-border bg-background p-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium">{t("cropPdf.applyTo")}</label>
                <select className={control} value={applyMode} onChange={(e) => setApplyMode(e.target.value as ApplyMode)}>
                  <option value="all">{t("cropPdf.allPages")}</option>
                  <option value="current">{t("cropPdf.currentPageOnly")}</option>
                  <option value="selected">{t("cropPdf.selectedPages")}</option>
                </select>
                {applyMode === "selected" && (
                  <label className="block space-y-1 text-sm">
                    <span>{t("cropPdf.pageSelection")}</span>
                    <input className={control} value={selectedPagesInput} onChange={(e) => setSelectedPagesInput(e.target.value)} placeholder="1, 3-5" />
                  </label>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-start gap-2 text-sm">
                  <input type="radio" name={`${id}-same`} checked={sameCrop} onChange={() => setSameCrop(true)} className="mt-1 accent-primary" />
                  <span>{t("cropPdf.sameCrop")}</span>
                </label>
                <label className="flex items-start gap-2 text-sm">
                  <input type="radio" name={`${id}-same`} checked={!sameCrop} onChange={() => setSameCrop(false)} className="mt-1 accent-primary" />
                  <span>{t("cropPdf.perPage")}</span>
                </label>
              </div>

              <div className="space-y-2 border-t border-border pt-4">
                <p className="text-sm font-medium">{t("cropPdf.margins")}</p>
                <div className="grid grid-cols-2 gap-2">
                  {(["top", "bottom", "left", "right"] as const).map((side) => (
                    <label key={side} className="block space-y-1 text-sm">
                      <span>{t(`cropPdf.${side}`)}</span>
                      <input type="number" min={0} step={1} className={control} value={Math.round(margins[side] * 10) / 10} onChange={(e) => onMarginChange(side, e.target.value)} />
                    </label>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={resetCrop}>{t("cropPdf.resetCrop")}</Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => updateActiveCrop(fullCrop(activeSize))}>{t("cropPdf.resetMargins")}</Button>
                </div>
              </div>

              <div className="space-y-2 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground">{t("cropPdf.dimensions").replace("{width}", n(cropPx(activeCrop.width))).replace("{height}", n(cropPx(activeCrop.height)))}</p>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" onClick={() => void applyCrop()} disabled={!canCrop}>
                    <Crop className="size-4" aria-hidden />{busy ? t("cropPdf.processing") : t("cropPdf.cropButton")}
                  </Button>
                  {outputUrl && <Button render={<a href={outputUrl} download="cropped-document.pdf" />}><Download aria-hidden />{t("cropPdf.download")}</Button>}
                  {outputUrl && <Button type="button" variant="outline" onClick={resetAll}>{t("cropPdf.startOver")}</Button>}
                </div>
              </div>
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
        canvas.style.width = "100%"
        canvas.style.height = "100%"
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        await page.render({ canvas, canvasContext: ctx, viewport }).promise
      } catch { /* ignore */ }
    })()
    return () => { cancelled = true }
  }, [doc, pageNumber, width])
  return <canvas ref={canvasRef} className="block h-full w-full" />
}

function ThumbCanvas({ doc, pageNumber, width }: { doc: PDFDocumentProxy; pageNumber: number; width: number }) {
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
        const viewport = page.getViewport({ scale: Math.min(scale, 0.3) })
        const dpr = 1
        canvas.width = Math.floor(viewport.width * dpr)
        canvas.height = Math.floor(viewport.height * dpr)
        canvas.style.width = "100%"
        canvas.style.height = "auto"
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        await page.render({ canvas, canvasContext: ctx, viewport }).promise
      } catch { /* ignore */ }
    })()
    return () => { cancelled = true }
  }, [doc, pageNumber, width])
  return <canvas ref={canvasRef} className="block h-auto w-full" />
}

function CropOverlay({ crop, page, onPointerDown, onPointerMove, onPointerUp }: {
  crop: CropRect
  page: PageSize
  onPointerDown: (e: ReactPointerEvent, kind: DragKind) => void
  onPointerMove: (e: ReactPointerEvent) => void
  onPointerUp: () => void
}) {
  const left = (crop.x / page.width) * 100
  const top = (crop.y / page.height) * 100
  const width = (crop.width / page.width) * 100
  const height = (crop.height / page.height) * 100
  const right = 100 - left - width
  const bottom = 100 - top - height

  const handle = "absolute z-10 bg-white border border-primary rounded-sm"
  return (
    <div className="absolute inset-0 touch-none" onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
      {/* dimmed areas */}
      <div className="absolute left-0 top-0 bg-black/35" style={{ width: "100%", height: `${top}%` }} />
      <div className="absolute left-0 bg-black/35" style={{ top: `${top}%`, width: `${left}%`, height: `${height}%` }} />
      <div className="absolute right-0 bg-black/35" style={{ top: `${top}%`, width: `${right}%`, height: `${height}%` }} />
      <div className="absolute bottom-0 left-0 bg-black/35" style={{ width: "100%", height: `${bottom}%` }} />

      {/* crop box */}
      <div
        className="absolute cursor-move border-2 border-primary"
        style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, boxShadow: "0 0 0 1px rgba(255,255,255,0.6)" }}
        onPointerDown={(e) => onPointerDown(e, "move")}
      >
        {/* edge handles */}
        <div className={`${handle} -top-1 left-1/2 h-2 w-6 -translate-x-1/2 cursor-ns-resize`} onPointerDown={(e) => onPointerDown(e, "n")} />
        <div className={`${handle} -bottom-1 left-1/2 h-2 w-6 -translate-x-1/2 cursor-ns-resize`} onPointerDown={(e) => onPointerDown(e, "s")} />
        <div className={`${handle} top-1/2 -left-1 h-6 w-2 -translate-y-1/2 cursor-ew-resize`} onPointerDown={(e) => onPointerDown(e, "w")} />
        <div className={`${handle} top-1/2 -right-1 h-6 w-2 -translate-y-1/2 cursor-ew-resize`} onPointerDown={(e) => onPointerDown(e, "e")} />
        {/* corner handles */}
        <div className={`${handle} -top-1.5 -left-1.5 size-3 cursor-nwse-resize`} onPointerDown={(e) => onPointerDown(e, "nw")} />
        <div className={`${handle} -top-1.5 -right-1.5 size-3 cursor-nesw-resize`} onPointerDown={(e) => onPointerDown(e, "ne")} />
        <div className={`${handle} -bottom-1.5 -left-1.5 size-3 cursor-nesw-resize`} onPointerDown={(e) => onPointerDown(e, "sw")} />
        <div className={`${handle} -bottom-1.5 -right-1.5 size-3 cursor-nwse-resize`} onPointerDown={(e) => onPointerDown(e, "se")} />
      </div>
    </div>
  )
}

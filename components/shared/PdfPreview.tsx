"use client"

/**
 * PdfPreview — the single, shared in-app PDF viewer used by every Prepza tool
 * that uploads, generates or modifies PDF files.
 *
 * HOW FUTURE PDF TOOLS USE IT
 * ---------------------------
 *   import { PdfPreview } from "@/components/shared/PdfPreview"
 *
 *   // 1. From a File the user uploaded
 *   <PdfPreview source={file} title={file.name} />
 *
 *   // 2. From a Blob your tool produced (pdf-lib, pdfjs, …)
 *   <PdfPreview source={blob} title="merged-document.pdf" />
 *
 *   // 3. From an object URL you created yourself (you still revoke it)
 *   <PdfPreview source={objectUrl} height={520} />
 *
 *   // 4. From raw bytes
 *   <PdfPreview source={new Uint8Array(bytes)} />
 *
 * Props
 * -----
 *   source      File | Blob | ArrayBuffer | Uint8Array | URL string (required)
 *   title       optional document label shown in the toolbar (usually the file name)
 *   height      optional preview height in px or any CSS length (default 480)
 *   initialPage optional first page to scroll to (default 1)
 *   className   optional extra classes for the outer card
 *
 * Notes for tool authors
 * ----------------------
 * - Everything runs in the browser: no upload, no network request, no backend.
 * - The viewer owns its rendering resources and cleans them up when `source`
 *   changes or the component unmounts. Object URLs passed in stay owned by the
 *   caller (revoke them exactly as you do today).
 * - Do not build a per-tool viewer: pass your PDF here instead.
 */

import {
  ChevronLeft,
  ChevronRight,
  FileText,
  LoaderCircle,
  Maximize2,
  MoveHorizontal,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type {
  PDFDocumentLoadingTask,
  PDFDocumentProxy,
  RenderTask,
} from "pdfjs-dist"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getPdfjs } from "@/lib/pdfjs"
import { cn } from "@/lib/utils"

/** Anything a tool can hand us: a file, raw bytes, or a (object) URL. */
export type PdfSource = File | Blob | ArrayBuffer | Uint8Array | string

export type PdfPreviewProps = {
  source: PdfSource
  password?: string
  title?: string
  height?: number | string
  initialPage?: number
  className?: string
}

type ZoomMode = "fit-width" | "fit-page" | "manual"
type ZoomState = { mode: ZoomMode; scale: number }
type Box = { width: number; height: number }
type Status = "loading" | "ready" | "error"
type LoadedDocument = {
  source: PdfSource
  password?: string
  doc: PDFDocumentProxy
  pageCount: number
  firstPage: Box
}

/** Padding of the scrolling viewport (p-4 → 16px on every side). */
const VIEW_PADDING = 32
/** Gap kept above the page when jumping to a page. */
const PAGE_GAP = 16
const MIN_SCALE = 0.2
const MAX_SCALE = 5
const ZOOM_STEP = 1.25
const RENDER_MARGIN = "700px 0px"
const DEFAULT_HEIGHT = 480

/**
 * Turns the supported sources into bytes for PDF.js.
 * Returns `null` when the source is a URL, which PDF.js fetches itself.
 * Copies are made where needed because PDF.js transfers buffers to its worker.
 */
async function readPdfBytes(source: PdfSource): Promise<Uint8Array | null> {
  if (typeof source === "string") return null
  if (source instanceof Uint8Array) return new Uint8Array(source)
  if (source instanceof ArrayBuffer) return new Uint8Array(source.slice(0))
  return new Uint8Array(await source.arrayBuffer())
}

export function PdfPreview({
  source,
  password,
  title,
  height = DEFAULT_HEIGHT,
  initialPage = 1,
  className,
}: PdfPreviewProps) {
  const { t, language } = useTranslations()
  const text = (value: number) => localizeNumber(value, language)

  const [loaded, setLoaded] = useState<LoadedDocument | null>(null)
  const [loadError, setLoadError] = useState<{ source: PdfSource; password?: string } | null>(null)
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [draftPage, setDraftPage] = useState(String(initialPage))
  const [zoom, setZoom] = useState<ZoomState>({ mode: "fit-width", scale: 1 })
  const [box, setBox] = useState<Box>({ width: 0, height: 0 })
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)

  const pageRefs = useRef(new Map<number, HTMLDivElement>())
  const initialPageRef = useRef(initialPage)
  const didInitialScroll = useRef(false)
  const frameRef = useRef(0)

  /* State derived from the current source: no effect is needed to reset it.
     The loadingTask check drops a document whose task was already destroyed
     (the source switched away and back before the reload finished), so pages
     never render from a torn-down transport — they wait for the fresh load. */
  const active =
    loaded && loaded.source === source && loaded.password === password && !loaded.doc.loadingTask.destroyed
      ? loaded
      : null
  const status: Status = active
    ? "ready"
    : loadError?.source === source && loadError.password === password
      ? "error"
      : "loading"
  const pageCount = active?.pageCount ?? 0
  const firstPage = active?.firstPage ?? null

  /* ------------------------------------------------------------------ load */
  useEffect(() => {
    let cancelled = false
    let loadingTask: PDFDocumentLoadingTask | null = null
    const pages = pageRefs.current
    didInitialScroll.current = false

    void (async () => {
      try {
        const pdfjs = await getPdfjs()
        const bytes = await readPdfBytes(source)
        if (cancelled) return
        loadingTask = bytes
          ? pdfjs.getDocument({ data: bytes, password })
          : pdfjs.getDocument({ url: source as string, password })
        const document = await loadingTask.promise
        if (cancelled) return
        const page = await document.getPage(1)
        if (cancelled) return
        const viewport = page.getViewport({ scale: 1 })
        setLoaded({
          source,
          password,
          doc: document,
          pageCount: document.numPages,
          firstPage: { width: viewport.width, height: viewport.height },
        })
        setLoadError(null)
        setCurrentPage(initialPageRef.current)
        setDraftPage(String(initialPageRef.current))
      } catch {
        if (!cancelled) setLoadError({ source, password })
      }
    })()

    return () => {
      cancelled = true
      pages.clear()
      void loadingTask?.destroy()
    }
  }, [source, password])

  /* --------------------------------------------------------------- measure */
  useEffect(() => {
    if (!scroller) return
    const measure = () => {
      const width = scroller.clientWidth
      const height = scroller.clientHeight
      setBox((previous) =>
        previous.width === width && previous.height === height
          ? previous
          : { width, height }
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [scroller])

  /* --------------------------------------------------------- page tracking */
  const goToPage = useCallback(
    (pageNumber: number) => {
      const node = pageRefs.current.get(pageNumber)
      if (!node || !scroller) return
      scroller.scrollTo({ top: Math.max(0, node.offsetTop - PAGE_GAP) })
      setCurrentPage(pageNumber)
      setDraftPage(String(pageNumber))
    },
    [scroller]
  )

  useEffect(() => {
    if (!scroller || status !== "ready") return
    const update = () => {
      const limit = scroller.scrollTop + scroller.clientHeight / 3
      let visible = 1
      for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
        const node = pageRefs.current.get(pageNumber)
        if (node && node.offsetTop <= limit) visible = pageNumber
      }
      setCurrentPage((previous) => (previous === visible ? previous : visible))
    }
    const onScroll = () => {
      if (frameRef.current) return
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = 0
        update()
      })
    }
    scroller.addEventListener("scroll", onScroll, { passive: true })
    update()
    return () => {
      scroller.removeEventListener("scroll", onScroll)
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
        frameRef.current = 0
      }
    }
  }, [scroller, status, pageCount])

  const registerPage = useCallback(
    (pageNumber: number, node: HTMLDivElement | null) => {
      if (node) pageRefs.current.set(pageNumber, node)
      else pageRefs.current.delete(pageNumber)
    },
    []
  )

  /* ------------------------------------------------------------------ zoom */
  const effectiveScale = useMemo(() => {
    if (zoom.mode === "manual") return zoom.scale
    if (!firstPage || box.width <= VIEW_PADDING || box.height <= VIEW_PADDING) {
      return 1
    }
    const width = (box.width - VIEW_PADDING) / firstPage.width
    if (zoom.mode === "fit-width") {
      return Math.min(Math.max(width, MIN_SCALE), MAX_SCALE)
    }
    const height = (box.height - VIEW_PADDING) / firstPage.height
    return Math.min(Math.max(Math.min(width, height), MIN_SCALE), MAX_SCALE)
  }, [zoom, firstPage, box])

  const zoomBy = (factor: number) => {
    setZoom({
      mode: "manual",
      scale: Math.min(Math.max(effectiveScale * factor, MIN_SCALE), MAX_SCALE),
    })
  }

  /* ---------------------------------------------------------- initial jump */
  useEffect(() => {
    if (status !== "ready" || didInitialScroll.current) return
    didInitialScroll.current = true
    const target = initialPageRef.current
    if (target > 1) requestAnimationFrame(() => goToPage(target))
  }, [status, goToPage])

  const commitPage = () => {
    const value = Number(draftPage)
    if (Number.isInteger(value) && value >= 1 && value <= pageCount) {
      goToPage(value)
    } else {
      setDraftPage(String(currentPage))
    }
  }

  const stepPage = (delta: number) => {
    goToPage(Math.min(Math.max(currentPage + delta, 1), Math.max(pageCount, 1)))
  }

  const pageLabel = (pageNumber: number) =>
    t("pdfPreview.page")
      .replace("{current}", text(pageNumber))
      .replace("{total}", text(pageCount))

  const attachScroller = useCallback((node: HTMLDivElement | null) => {
    setScroller(node)
  }, [])

  return (
    <section
      aria-label={title ?? t("pdfPreview.document")}
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-card)]",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border px-3 py-2">
        <p
          className="min-w-0 flex-1 truncate text-sm font-medium"
          title={title ?? t("pdfPreview.document")}
        >
          {title ?? t("pdfPreview.document")}
        </p>

        {status === "ready" && (
          <div className="flex flex-wrap items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("pdfPreview.previous")}
              disabled={currentPage <= 1}
              onClick={() => stepPage(-1)}
            >
              <ChevronLeft aria-hidden />
            </Button>
            <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="sr-only">{t("pdfPreview.goToPage")}</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={Math.max(pageCount, 1)}
                value={draftPage}
                onChange={(event) => setDraftPage(event.target.value)}
                onBlur={commitPage}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    commitPage()
                  }
                }}
                className="w-14 rounded-md border border-input bg-background px-1.5 py-1 text-center text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              />
              <span aria-hidden>/{text(pageCount)}</span>
            </label>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("pdfPreview.next")}
              disabled={currentPage >= pageCount}
              onClick={() => stepPage(1)}
            >
              <ChevronRight aria-hidden />
            </Button>

            <span
              aria-hidden
              className="mx-1 hidden h-5 w-px bg-border sm:block"
            />

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("pdfPreview.zoomOut")}
              disabled={effectiveScale <= MIN_SCALE}
              onClick={() => zoomBy(1 / ZOOM_STEP)}
            >
              <ZoomOut aria-hidden />
            </Button>
            <span className="min-w-14 text-center text-xs text-muted-foreground">
              {t("pdfPreview.zoom").replace(
                "{percent}",
                text(Math.round(effectiveScale * 100))
              )}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("pdfPreview.zoomIn")}
              disabled={effectiveScale >= MAX_SCALE}
              onClick={() => zoomBy(ZOOM_STEP)}
            >
              <ZoomIn aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("pdfPreview.fitWidth")}
              aria-pressed={zoom.mode === "fit-width"}
              onClick={() => setZoom({ mode: "fit-width", scale: 1 })}
            >
              <MoveHorizontal aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("pdfPreview.fitPage")}
              aria-pressed={zoom.mode === "fit-page"}
              onClick={() => setZoom({ mode: "fit-page", scale: 1 })}
            >
              <Maximize2 aria-hidden />
            </Button>
          </div>
        )}
      </div>

      <div
        ref={attachScroller}
        style={{
          height: typeof height === "number" ? `${height}px` : height,
          maxHeight: "75vh",
        }}
        className="relative overflow-auto bg-muted/40 p-4"
      >
        <p aria-live="polite" className="sr-only">
          {status === "ready" ? pageLabel(currentPage) : ""}
        </p>

        {status === "loading" && (
          <div
            role="status"
            className="flex min-h-40 flex-col items-center justify-center gap-2 text-sm text-muted-foreground"
          >
            <LoaderCircle
              className="size-5 animate-spin text-brand"
              aria-hidden
            />
            {t("pdfPreview.loading")}
          </div>
        )}

        {status === "error" && (
          <div
            role="alert"
            className="flex min-h-40 flex-col items-center justify-center gap-2 px-4 text-center"
          >
            <FileText className="size-6 text-muted-foreground" aria-hidden />
            <p className="max-w-sm text-sm text-muted-foreground">
              {t("pdfPreview.error")}
            </p>
          </div>
        )}

        {status === "ready" && active && (
          <div className="relative mx-auto flex w-fit flex-col items-center gap-4">
            {Array.from(
              { length: active.pageCount },
              (_, index) => index + 1
            ).map((pageNumber) => (
              <PdfPage
                key={pageNumber}
                doc={active.doc}
                pageNumber={pageNumber}
                pageCount={active.pageCount}
                scrollElement={scroller}
                zoom={zoom}
                box={box}
                onRegister={registerPage}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

type PdfPageProps = {
  doc: PDFDocumentProxy
  pageNumber: number
  pageCount: number
  scrollElement: HTMLElement | null
  zoom: ZoomState
  box: Box
  onRegister: (pageNumber: number, node: HTMLDivElement | null) => void
}

function PdfPage({
  doc,
  pageNumber,
  pageCount,
  scrollElement,
  zoom,
  box,
  onRegister,
}: PdfPageProps) {
  const { t, language } = useTranslations()
  const holderRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [near, setNear] = useState(false)
  const [sized, setSized] = useState<{
    doc: PDFDocumentProxy
    box: Box
  } | null>(null)
  const [failedDoc, setFailedDoc] = useState<PDFDocumentProxy | null>(null)

  const register = useCallback(
    (node: HTMLDivElement | null) => {
      holderRef.current = node
      onRegister(pageNumber, node)
    },
    [onRegister, pageNumber]
  )

  /* Page sizes and failures belong to a specific document: when `doc` changes
     they simply stop matching, so no reset effect is needed. */
  const base = sized && sized.doc === doc ? sized.box : null
  const failed = failedDoc === doc
  /* Without a scroll container (never happens in practice) render eagerly. */
  const visible = near || !scrollElement

  /* Render pages that are close to the viewport instead of all of them. */
  useEffect(() => {
    const node = holderRef.current
    if (!node || !scrollElement) return
    const observer = new IntersectionObserver(
      (entries) => setNear(entries.some((entry) => entry.isIntersecting)),
      { root: scrollElement, rootMargin: RENDER_MARGIN }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [scrollElement])

  /* Page dimensions reserve the right amount of space before the first paint.
     getPage can throw synchronously when the document's transport is already
     torn down, so the call is wrapped in try/catch like the render effect. */
  useEffect(() => {
    if (!visible || base || failed) return
    let cancelled = false
    void (async () => {
      try {
        const page = await doc.getPage(pageNumber)
        if (cancelled) return
        const viewport = page.getViewport({ scale: 1 })
        setSized({
          doc,
          box: { width: viewport.width, height: viewport.height },
        })
      } catch {
        if (!cancelled) setFailedDoc(doc)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [doc, pageNumber, visible, base, failed])

  const scale = useMemo(() => {
    if (zoom.mode === "manual") return zoom.scale
    if (!base || box.width <= VIEW_PADDING || box.height <= VIEW_PADDING)
      return 1
    const width = (box.width - VIEW_PADDING) / base.width
    if (zoom.mode === "fit-width") {
      return Math.min(Math.max(width, MIN_SCALE), MAX_SCALE)
    }
    const height = (box.height - VIEW_PADDING) / base.height
    return Math.min(Math.max(Math.min(width, height), MIN_SCALE), MAX_SCALE)
  }, [zoom, base, box])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!visible || !base || !canvas || failed) return
    let cancelled = false
    let task: RenderTask | undefined
    void (async () => {
      try {
        const page = await doc.getPage(pageNumber)
        const viewport = page.getViewport({ scale })
        if (cancelled) return
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = Math.max(1, Math.floor(viewport.width * pixelRatio))
        canvas.height = Math.max(1, Math.floor(viewport.height * pixelRatio))
        canvas.style.width = `${Math.max(1, Math.floor(viewport.width))}px`
        canvas.style.height = `${Math.max(1, Math.floor(viewport.height))}px`
        task = page.render({
          canvas,
          viewport,
          transform:
            pixelRatio > 1 ? [pixelRatio, 0, 0, pixelRatio, 0, 0] : undefined,
          background: "#ffffff",
        })
        await task.promise
      } catch {
        if (!cancelled) setFailedDoc(doc)
      }
    })()
    return () => {
      cancelled = true
      task?.cancel()
    }
  }, [doc, pageNumber, visible, base, scale, failed])

  const label = t("pdfPreview.page")
    .replace("{current}", localizeNumber(pageNumber, language))
    .replace("{total}", localizeNumber(pageCount, language))

  return (
    <div
      ref={register}
      style={
        base
          ? {
              width: Math.max(1, Math.floor(base.width * scale)),
              height: Math.max(1, Math.floor(base.height * scale)),
            }
          : undefined
      }
      className={cn(
        "relative flex min-h-40 items-center justify-center overflow-hidden rounded-sm border border-border bg-white shadow-sm",
        !base && "w-full min-w-56"
      )}
    >
      {failed ? (
        <p className="px-3 text-center text-xs text-muted-foreground">
          {t("pdfPreview.pageError")}
        </p>
      ) : (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={label}
          className="block"
        />
      )}
      {!base && !failed && (
        <LoaderCircle
          className="absolute size-5 animate-spin text-muted-foreground"
          aria-hidden
        />
      )}
    </div>
  )
}

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react"
import { createPortal } from "react-dom"
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import type { CvBlock } from "@/lib/cv-document"
import { paginateDocument, type PaperSpec } from "@/lib/cv-pagination"

import "./cv-print.css"

const A4_WIDTH = (210 * 96) / 25.4

export type DocumentPreviewHandle = { print: () => void }
export type PreviewStatus = "empty" | "loading" | "ready" | "error"

/** A fully rendered document, independent of how it was authored. */
export type PreviewDocument = PaperSpec & {
  blocks: CvBlock[]
  /** Base name the browser suggests when saving the print output as PDF. */
  filename: string
}

/**
 * Shared A4 preview used by every CV, resume and letter tool: it measures the
 * real pages, paginates them and exposes a print action that produces a
 * selectable-text PDF through the browser's own print pipeline.
 */
export function DocumentPreview({
  doc,
  handle,
  onStatus,
  emptyText,
}: {
  doc: PreviewDocument
  handle: Ref<DocumentPreviewHandle>
  onStatus: (status: PreviewStatus) => void
  /** Shown when the document has no content yet. Defaults to the CV wording. */
  emptyText?: string
}) {
  const { language, t } = useTranslations()
  const blocks = doc.blocks
  const papers = useRef<HTMLDivElement>(null)
  const printRoot = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const restoreTitle = useRef<(() => void) | null>(null)
  const [printAvailable, setPrintAvailable] = useState(false)
  const [pageCount, setPageCount] = useState(0)
  const [page, setPage] = useState(0)
  const [availableWidth, setAvailableWidth] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [error, setError] = useState(false)
  const active = Math.max(0, Math.min(page, pageCount - 1))
  const scale =
    Math.min(1, Math.max(0.2, (availableWidth - 24) / A4_WIDTH)) * zoom

  useEffect(() => {
    const target = frame.current
    if (!target) return
    const observer = new ResizeObserver(([entry]) =>
      setAvailableWidth(entry.contentRect.width)
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let mounted = true
    queueMicrotask(() => {
      if (mounted) setPrintAvailable(true)
    })
    return () => {
      mounted = false
      restoreTitle.current?.()
    }
  }, [])

  useEffect(() => {
    const target = papers.current
    const print = printRoot.current
    if (!target || !print) return
    let current = true
    onStatus(blocks.length ? "loading" : "empty")

    async function render() {
      try {
        let pages: HTMLElement[] = []
        if (blocks.length) {
          const styles = getComputedStyle(document.documentElement)
          const text = blocks
            .flatMap((block) => block.parts.map((part) => part.text))
            .join(" ")
          const families = ["--font-sans", "--font-bengali"]
            .map((name) => styles.getPropertyValue(name).trim())
            .filter(Boolean)
          await Promise.all(
            families.flatMap((family) =>
              [400, 700].map((weight) =>
                document.fonts.load(`${weight} 14px ${family}`, text)
              )
            )
          )
          if (!current) return
          pages = paginateDocument(
            { paperClass: doc.paperClass, language: doc.language, pageNumbers: doc.pageNumbers },
            blocks
          )
        } else {
          await Promise.resolve()
        }
        if (!current) return
        const currentPage = Math.max(
          0,
          Math.min(Number(target?.dataset.currentPage ?? 0), pages.length - 1)
        )
        print?.replaceChildren(...pages.map((paper) => paper.cloneNode(true)))
        pages.forEach((paper, index) => {
          paper.hidden = index !== currentPage
        })
        target?.replaceChildren(...pages)
        setError(false)
        setPageCount(pages.length)
        onStatus(pages.length ? "ready" : "empty")
      } catch {
        if (!current) return
        setError(true)
        setPageCount(0)
        print?.replaceChildren()
        target?.replaceChildren()
        onStatus("error")
      }
    }

    void render()
    return () => {
      current = false
    }
  }, [blocks, doc.paperClass, doc.language, doc.pageNumbers, onStatus, printAvailable])

  useEffect(() => {
    if (!papers.current) return
    Array.from(papers.current.children).forEach((child, index) => {
      if (child instanceof HTMLElement) child.hidden = index !== active
    })
  }, [active])

  useImperativeHandle(
    handle,
    () => ({
      print() {
        if (!printRoot.current?.childElementCount) return
        restoreTitle.current?.()
        const originalTitle = document.title
        function restore() {
          window.removeEventListener("afterprint", restore)
          document.title = originalTitle
          restoreTitle.current = null
        }
        restoreTitle.current = restore
        // The browser suggests this name in the "Save as PDF" dialog.
        document.title = doc.filename
        window.addEventListener("afterprint", restore, { once: true })
        try {
          window.print()
        } catch (error) {
          restore()
          throw error
        }
      },
    }),
    [doc.filename]
  )

  const pageLabel = t("cv.page")
    .replace("{current}", localizeNumber(pageCount ? active + 1 : 0, language))
    .replace("{total}", localizeNumber(pageCount, language))

  return (
    <section
      aria-labelledby="cv-preview-heading"
      className="min-w-0 overflow-hidden rounded-xl border border-border bg-muted"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 py-3 sm:px-4">
        <h2 id="cv-preview-heading" className="text-sm font-semibold">
          {t("cv.preview")}
        </h2>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("cv.zoomOut")}
            disabled={zoom <= 0.7}
            onClick={() =>
              setZoom((previous) => Math.max(0.7, previous - 0.15))
            }
          >
            <Minus aria-hidden />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setZoom(1)}
            title={t("cv.textZoom").replace(
              "{percent}",
              localizeNumber(Math.round(zoom * 100), language)
            )}
          >
            {zoom === 1
              ? t("cv.fit")
              : `${localizeNumber(Math.round(zoom * 100), language)}%`}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("cv.zoomIn")}
            disabled={zoom >= 1.9}
            onClick={() =>
              setZoom((previous) => Math.min(1.9, previous + 0.15))
            }
          >
            <Plus aria-hidden />
          </Button>
        </div>
      </div>
      <div
        ref={frame}
        className="max-h-[min(76vh,66rem)] min-w-0 overflow-auto p-3"
      >
        {(error || !blocks.length) && (
          <p
            role="status"
            className="grid min-h-72 place-content-center rounded-lg border border-dashed border-border bg-surface p-5 text-center text-sm text-muted-foreground"
          >
            {error
              ? t("cv.error.preview")
              : (emptyText ?? t("cv.emptyPreview"))}
          </p>
        )}
        <div
          ref={papers}
          className="cv-preview-papers w-max min-w-full"
          data-current-page={active}
          style={{ zoom: scale }}
        />
      </div>
      <div className="flex items-center justify-center gap-3 border-t border-border bg-surface px-3 py-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          disabled={active === 0}
          aria-label={t("cv.previousPage")}
          onClick={() => {
            setPage(active - 1)
            frame.current?.scrollTo(0, 0)
          }}
        >
          <ChevronLeft aria-hidden />
        </Button>
        <p className="text-xs font-medium" aria-live="polite">
          {pageLabel}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          disabled={active >= pageCount - 1}
          aria-label={t("cv.nextPage")}
          onClick={() => {
            setPage(active + 1)
            frame.current?.scrollTo(0, 0)
          }}
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>
      {printAvailable &&
        createPortal(
          <div id="prepza-cv-print" ref={printRoot} />,
          document.body
        )}
    </section>
  )
}

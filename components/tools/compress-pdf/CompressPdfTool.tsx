"use client"

import {
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
} from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Check,
  Download,
  FileText,
  LoaderCircle,
  Minimize2,
  Plus,
  Replace,
  ShieldCheck,
  Trash2,
  Upload,
  Zap,
} from "lucide-react"

import { PdfPreviewTabs, type PdfPreviewDocument } from "@/components/shared/PdfPreviewTabs"
import { PdfWorkspace } from "@/components/shared/PdfWorkspace"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber, type TranslationKey } from "@/data/translations"
import { getTool } from "@/data/tools"
import { readPdfPageCount } from "@/lib/pdfjs"
import { zipPdfs } from "@/lib/zip"
import { cn } from "@/lib/utils"
import type { CompressionLevel } from "@/lib/compress-pdf"

const tool = getTool("compress-pdf")

const LEVELS: {
  id: CompressionLevel
  titleKey: TranslationKey
  descriptionKey: TranslationKey
}[] = [
  {
    id: "extreme",
    titleKey: "compressPdf.levelExtreme",
    descriptionKey: "compressPdf.levelExtremeDesc",
  },
  {
    id: "recommended",
    titleKey: "compressPdf.levelRecommended",
    descriptionKey: "compressPdf.levelRecommendedDesc",
  },
  {
    id: "less",
    titleKey: "compressPdf.levelLess",
    descriptionKey: "compressPdf.levelLessDesc",
  },
]

const LEVEL_BADGE: Record<CompressionLevel, TranslationKey> = {
  extreme: "compressPdf.levelExtreme",
  recommended: "compressPdf.levelRecommended",
  less: "compressPdf.levelLess",
}

type Item = { id: number; file: File; pages: number }

type Result = {
  id: number
  name: string
  level: CompressionLevel
  original: File
  originalSize: number
  compressedSize: number
  bytes: Uint8Array
  url: string
  reduced: boolean
  imagesProcessed: number
  imagesSupported: number
}

function isPdf(file: File): boolean {
  return (
    file.name.toLowerCase().endsWith(".pdf") &&
    (file.type === "application/pdf" || file.type === "")
  )
}

function outputName(name: string): string {
  const base = name.toLowerCase().endsWith(".pdf") ? name.slice(0, -4) : name
  return `${base}_compressed.pdf`
}

export function CompressPdfTool() {
  const { t, language } = useTranslations()
  const [items, setItems] = useState<Item[]>([])
  const [results, setResults] = useState<Result[]>([])
  const [level, setLevel] = useState<CompressionLevel>("recommended")
  const [activeId, setActiveId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [adding, setAdding] = useState(false)
  const [zipping, setZipping] = useState(false)
  const [replacingId, setReplacingId] = useState<number | null>(null)
  const [progress, setProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const replaceInput = useRef<HTMLInputElement>(null)
  const replaceId = useRef<number | null>(null)
  const nextId = useRef(0)
  const nextResultId = useRef(0)
  const id = useId()

  // Revoke compressed output URLs when results are replaced or on unmount.
  useEffect(
    () => () => {
      results.forEach((result) => URL.revokeObjectURL(result.url))
    },
    [results]
  )

  const text = (value: number) => localizeNumber(value, language)
  const formatSize = (bytes: number) =>
    bytes < 1024
      ? `${text(bytes)} B`
      : bytes < 1048576
        ? `${text(Number((bytes / 1024).toFixed(1)))} KB`
        : `${text(Number((bytes / 1048576).toFixed(1)))} MB`

  function clearResults() {
    setResults([])
    setProgress(0)
  }

  async function add(incoming: FileList | File[]) {
    if (busy || adding) return
    const list = Array.from(incoming)
    const valid = list.filter(isPdf)
    if (!valid.length) {
      setError(t("mergePdf.invalid"))
      if (input.current) input.current.value = ""
      return
    }
    setAdding(true)
    setError("")
    try {
      const settled = await Promise.allSettled(
        valid.map(async (file) => ({
          file,
          pages: await readPdfPageCount(new Uint8Array(await file.arrayBuffer())),
        }))
      )
      const added: Item[] = []
      let failed: string | null = null
      for (const [index, outcome] of settled.entries()) {
        if (outcome.status === "fulfilled") {
          added.push({ id: nextId.current++, ...outcome.value })
        } else if (!failed) {
          failed = valid[index].name
        }
      }
      if (added.length) {
        setItems((previous) => [...previous, ...added])
        clearResults()
        setActiveId(`f${added[0].id}`)
      }
      if (failed) {
        setError(t("mergePdf.readError").replace("{file}", () => failed as string))
      } else if (valid.length !== list.length) {
        setError(t("mergePdf.invalid"))
      }
    } finally {
      setAdding(false)
      if (input.current) input.current.value = ""
    }
  }

  async function loadSample() {
    if (busy || adding) return
    setAdding(true)
    setError("")
    try {
      const { createSamplePdf } = await import("@/lib/compress-pdf")
      const file = await createSamplePdf()
      const pages = await readPdfPageCount(new Uint8Array(await file.arrayBuffer()))
      const item: Item = { id: nextId.current++, file, pages }
      setItems((previous) => [...previous, item])
      clearResults()
      setActiveId(`f${item.id}`)
    } catch {
      setError(t("compressPdf.sampleError"))
    } finally {
      setAdding(false)
    }
  }

  function startReplace(item: Item) {
    replaceId.current = item.id
    replaceInput.current?.click()
  }

  async function replace(item: Item, file: File) {
    if (!isPdf(file)) {
      setError(t("mergePdf.invalid"))
      return
    }
    setReplacingId(item.id)
    setError("")
    try {
      const pages = await readPdfPageCount(new Uint8Array(await file.arrayBuffer()))
      setItems((previous) =>
        previous.map((entry) =>
          entry.id === item.id ? { ...entry, file, pages } : entry
        )
      )
      clearResults()
    } catch {
      setError(t("mergePdf.readError").replace("{file}", () => file.name))
    } finally {
      setReplacingId(null)
    }
  }

  function removeItem(itemId: number) {
    setItems((previous) => previous.filter((item) => item.id !== itemId))
    clearResults()
    setError("")
  }

  function clear() {
    setItems([])
    clearResults()
    setActiveId(null)
    setError("")
    if (input.current) input.current.value = ""
    if (replaceInput.current) replaceInput.current.value = ""
  }

  async function compress() {
    if (!items.length || busy || adding) return
    setBusy(true)
    setError("")
    clearResults()
    try {
      const { compressPdfBytes } = await import("@/lib/compress-pdf")
      const produced: Result[] = []
      for (const [index, item] of items.entries()) {
        setProgress(index + 1)
        try {
          const outcome = await compressPdfBytes(
            new Uint8Array(await item.file.arrayBuffer()),
            level
          )
          const bytes = new Uint8Array(outcome.bytes)
          produced.push({
            id: nextResultId.current++,
            name: outcome.reduced
              ? outputName(item.file.name)
              : item.file.name,
            level,
            original: item.file,
            originalSize: outcome.originalSize,
            compressedSize: outcome.compressedSize,
            bytes,
            url: URL.createObjectURL(
              new Blob([bytes], { type: "application/pdf" })
            ),
            reduced: outcome.reduced,
            imagesProcessed: outcome.imagesProcessed,
            imagesSupported: outcome.imagesSupported,
          })
        } catch {
          setError(
            t("compressPdf.saveError").replace("{file}", () => item.file.name)
          )
        }
      }
      if (produced.length) {
        setResults(produced)
        setActiveId(`r${produced[0].id}`)
      }
    } finally {
      setBusy(false)
    }
  }

  function downloadOriginal(result: Result) {
    const url = URL.createObjectURL(result.original)
    const link = document.createElement("a")
    link.href = url
    link.download = result.original.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function downloadZip() {
    if (!results.length || zipping) return
    setZipping(true)
    setError("")
    try {
      const used = new Set<string>()
      const entries: { name: string; bytes: Uint8Array }[] = []
      for (const result of results) {
        let name = result.reduced ? result.name : result.original.name
        if (used.has(name)) {
          const dot = name.toLowerCase().lastIndexOf(".pdf")
          const stem = dot >= 0 ? name.slice(0, dot) : name
          const suffix = dot >= 0 ? name.slice(dot) : ""
          let counter = 2
          while (used.has(`${stem} (${counter})${suffix}`)) counter += 1
          name = `${stem} (${counter})${suffix}`
        }
        used.add(name)
        entries.push({
          name,
          bytes: result.reduced
            ? result.bytes
            : new Uint8Array(await result.original.arrayBuffer()),
        })
      }
      const zipBytes = await zipPdfs(entries)
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(zipBytes)], { type: "application/zip" })
      )
      const link = document.createElement("a")
      link.href = url
      link.download = "compressed-documents.zip"
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      setError(t("compressPdf.zipError"))
    } finally {
      setZipping(false)
    }
  }

  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    if (!busy && !adding && event.dataTransfer.files.length) {
      void add(event.dataTransfer.files)
    }
  }

  const dragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!busy && !adding) setDragging(true)
  }
  const dragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDragging(false)
    }
  }

  const documents: PdfPreviewDocument[] = [
    ...items.map((item) => ({
      id: `f${item.id}`,
      label: item.file.name,
      source: item.file,
    })),
    ...results.map((result) => ({
      id: `r${result.id}`,
      label: result.name,
      source: result.url,
    })),
  ]

  const status = error ? (
    <p role="alert" className="text-destructive">
      {error}
    </p>
  ) : busy ? (
    <p>
      {t("compressPdf.compressing")
        .replace("{current}", text(Math.max(progress, 1)))
        .replace("{total}", text(items.length))}
    </p>
  ) : adding ? (
    <p>{t("compressPdf.adding")}</p>
  ) : results.length ? (
    <p className="text-positive">{t("compressPdf.success")}</p>
  ) : null

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <input
        ref={input}
        id={id}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        className="sr-only"
        onChange={(event) => {
          if (event.currentTarget.files) void add(event.currentTarget.files)
        }}
      />
      <input
        ref={replaceInput}
        type="file"
        accept=".pdf,application/pdf"
        className="sr-only"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          const target = replaceId.current
          event.currentTarget.value = ""
          const item = items.find((entry) => entry.id === target)
          if (file && item) void replace(item, file)
        }}
      />

      <header className="space-y-3">
        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-muted-foreground hover:text-brand focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("common.backToDashboard")}
        </Link>
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Minimize2 aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-semibold">{tool.name[language]}</h1>
            <p className="text-sm text-muted-foreground">
              {tool.description[language]}
            </p>
          </div>
        </div>
      </header>

      {items.length === 0 ? (
        <section className="space-y-4 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6">
          <div
            onDragOver={dragOver}
            onDragLeave={dragLeave}
            onDrop={drop}
            className={cn(
              "flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors",
              dragging ? "border-primary bg-accent" : "border-border bg-muted/30"
            )}
          >
            <Upload className="size-8 text-brand" aria-hidden />
            <label htmlFor={id} className="cursor-pointer text-sm font-medium">
              {t("compressPdf.upload")}
            </label>
            <Button
              type="button"
              variant="outline"
              disabled={adding}
              onClick={() => input.current?.click()}
            >
              {adding ? (
                <LoaderCircle className="animate-spin" aria-hidden />
              ) : (
                <Plus aria-hidden />
              )}
              {t("compressPdf.addMore")}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t("mergePdf.privacy")}
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={adding}
            onClick={() => void loadSample()}
          >
            <Zap aria-hidden />
            {t("compressPdf.sample")}
          </Button>
          <div aria-live="polite" className="min-h-5 text-sm">
            {status}
          </div>
        </section>
      ) : (
        <PdfWorkspace
          dragging={dragging}
          onDragOver={dragOver}
          onDragLeave={dragLeave}
          onDrop={drop}
          preview={
            <PdfPreviewTabs
              documents={documents}
              activeId={activeId ?? undefined}
              onSelect={setActiveId}
              height={600}
            />
          }
          panel={
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-medium">
                    {t("compressPdf.files")}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {text(items.length)}
                  </span>
                </div>
                <ul className="space-y-2">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-2 rounded-lg border border-border bg-background p-2.5"
                    >
                      <FileText
                        className="size-4 shrink-0 text-brand"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className="block truncate text-sm font-medium"
                          title={item.file.name}
                        >
                          {item.file.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatSize(item.file.size)} · {t("compressPdf.pages")}
                          : {text(item.pages)}
                        </span>
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={busy || adding || replacingId !== null}
                        aria-label={t("compressPdf.replace").replace(
                          "{file}",
                          () => item.file.name
                        )}
                        onClick={() => startReplace(item)}
                      >
                        {replacingId === item.id ? (
                          <LoaderCircle
                            className="animate-spin"
                            aria-hidden
                          />
                        ) : (
                          <Replace aria-hidden />
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={busy || adding}
                        aria-label={t("compressPdf.remove").replace(
                          "{file}",
                          () => item.file.name
                        )}
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy || adding}
                    onClick={() => input.current?.click()}
                  >
                    <Plus aria-hidden />
                    {t("compressPdf.addMore")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={busy || adding}
                    onClick={clear}
                  >
                    {t("compressPdf.clear")}
                  </Button>
                </div>
              </div>

              <fieldset
                disabled={busy || adding}
                className="space-y-2"
              >
                <legend className="text-sm font-medium">
                  {t("compressPdf.levelHeading")}
                </legend>
                <div className="space-y-2 pt-1">
                  {LEVELS.map((option) => (
                    <label key={option.id} className="relative block">
                      <input
                        type="radio"
                        name={`compress-level-${id}`}
                        className="peer sr-only"
                        checked={level === option.id}
                        onChange={() => setLevel(option.id)}
                      />
                      <span
                        className={cn(
                          "flex cursor-pointer flex-col gap-1 rounded-lg border px-3 py-2.5 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-ring",
                          level === option.id
                            ? "border-primary bg-accent"
                            : "border-border bg-background hover:border-primary/40"
                        )}
                      >
                        <span className="flex items-center gap-2 text-sm font-medium">
                          {option.id === "recommended" && (
                            <Zap className="size-3.5 text-brand" aria-hidden />
                          )}
                          {t(option.titleKey)}
                          {level === option.id && (
                            <Check
                              className="ml-auto size-4 text-primary"
                              aria-hidden
                            />
                          )}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {t(option.descriptionKey)}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <Button
                type="button"
                size="lg"
                className="w-full whitespace-normal"
                disabled={!items.length || busy || adding}
                onClick={() => void compress()}
              >
                {busy ? (
                  <LoaderCircle className="animate-spin" aria-hidden />
                ) : (
                  <Minimize2 aria-hidden />
                )}
                {busy
                  ? t("compressPdf.compressing")
                      .replace("{current}", text(Math.max(progress, 1)))
                      .replace("{total}", text(items.length))
                  : t(results.length ? "compressPdf.again" : "compressPdf.compress")}
              </Button>

              {results.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-sm font-medium">
                    {t("compressPdf.results")}
                  </h2>
                  <ul className="space-y-2">
                    {results.map((result) => {
                      const percent = Math.max(
                        1,
                        Math.round(
                          (1 - result.compressedSize / result.originalSize) * 100
                        )
                      )
                      const noImages =
                        result.imagesProcessed === 0 &&
                        result.imagesSupported === 0
                      return (
                        <li
                          key={result.id}
                          className="space-y-2 rounded-lg border border-border bg-background p-3"
                        >
                          <div className="flex items-center gap-2">
                            <FileText
                              className="size-4 shrink-0 text-brand"
                              aria-hidden
                            />
                            <span
                              className="min-w-0 flex-1 truncate text-sm font-medium"
                              title={result.name}
                            >
                              {result.name}
                            </span>
                            <span
                              className={cn(
                                "shrink-0 rounded-full border px-2 py-0.5 text-[0.65rem] font-medium",
                                result.reduced
                                  ? "border-positive/40 text-positive"
                                  : "border-border text-muted-foreground"
                              )}
                            >
                              {t(LEVEL_BADGE[result.level])}
                            </span>
                          </div>
                          {result.reduced ? (
                            <p className="text-xs text-muted-foreground">
                              {t("compressPdf.original")}:{" "}
                              {formatSize(result.originalSize)} →{" "}
                              {t("compressPdf.compressed")}:{" "}
                              {formatSize(result.compressedSize)} ·{" "}
                              <span className="font-medium text-positive">
                                {t("compressPdf.reduction").replace(
                                  "{percent}",
                                  text(percent)
                                )}
                              </span>{" "}
                              ·{" "}
                              {t("compressPdf.optimizedImages").replace(
                                "{count}",
                                text(result.imagesProcessed)
                              )}
                            </p>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              {t(noImages ? "compressPdf.noImages" : "compressPdf.noReduction").replace(
                                "{file}",
                                () => result.name
                              )}
                            </p>
                          )}
                          {result.reduced ? (
                            <Button
                              render={
                                <a
                                  href={result.url}
                                  download={result.name}
                                />
                              }
                              variant="outline"
                              size="sm"
                            >
                              <Download aria-hidden />
                              {t("compressPdf.download")}
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => downloadOriginal(result)}
                            >
                              <Download aria-hidden />
                              {t("compressPdf.downloadOriginal")}
                            </Button>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                  <div className="flex flex-wrap gap-2">
                    {results.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={zipping}
                        onClick={() => void downloadZip()}
                      >
                        {zipping ? (
                          <LoaderCircle className="animate-spin" aria-hidden />
                        ) : (
                          <Download aria-hidden />
                        )}
                        {t("compressPdf.downloadAll")}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={busy || adding}
                      onClick={clear}
                    >
                      {t("compressPdf.new")}
                    </Button>
                  </div>
                </div>
              )}

              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden
                />
                {t("mergePdf.privacy")}
              </p>
              <div aria-live="polite" className="min-h-5 text-sm">
                {status}
              </div>
            </>
          }
        />
      )}
    </div>
  )
}

"use client"

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type DragEvent,
} from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileArchive,
  FolderArchive,
  LoaderCircle,
  Maximize2,
  Minimize2,
  Search,
  Trash2,
  Upload,
} from "lucide-react"

import { ArchiveTree, kindIcon } from "./ArchiveTree"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber, type TranslationKey } from "@/data/translations"
import { getTool } from "@/data/tools"
import { cn } from "@/lib/utils"
import { fileKind, zipFiles } from "@/lib/zip"
import {
  ArchiveReadError,
  buildArchiveTree,
  collectFolderPaths,
  extractArchiveEntries,
  filterArchiveTree,
  MAX_ARCHIVE_BYTES,
  MAX_EXTRACT_BYTES,
  packExtractedFiles,
  readArchiveEntries,
  selectedFolderCount,
  sumUncompressed,
  type ArchiveEntry,
  type ArchiveFolder,
  type ExtractedFile,
  type ExtractionFailure,
} from "@/lib/zip-extractor"
import type { Language } from "@/types"

const tool = getTool("zip-extractor")

/** Uncompressed size above which the preview warns about browser memory. */
const MEMORY_WARNING_BYTES = 100 * 1024 * 1024

const TEXT_ENCODER = new TextEncoder()

/** A real 1×1 PNG so the sample archive contains a genuine image file. */
const SAMPLE_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="

function formatSize(bytes: number, language: Language): string {
  const text = (value: number) => localizeNumber(value, language)
  if (bytes < 1024) return `${text(bytes)} B`
  if (bytes < 1048576) return `${text(Number((bytes / 1024).toFixed(1)))} KB`
  return `${text(Number((bytes / 1048576).toFixed(1)))} MB`
}

function baseName(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1)
}

function archiveStem(name: string): string {
  return name.toLowerCase().endsWith(".zip") ? name.slice(0, -4) : name
}

function isZipFile(file: File): boolean {
  return (
    file.name.toLowerCase().endsWith(".zip") ||
    file.type === "application/zip" ||
    file.type === "application/x-zip-compressed"
  )
}

/** Nested sample content that exercises folders, images and text files. */
function sampleEntries(): { name: string; bytes: Uint8Array }[] {
  const binary = atob(SAMPLE_PNG_BASE64)
  const png = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    png[index] = binary.charCodeAt(index)
  }
  return [
    {
      name: "readme.txt",
      bytes: TEXT_ENCODER.encode(
        "Prepza sample archive.\nOpen the folders to preview their contents, then extract them."
      ),
    },
    {
      name: "assignment/cover-page.txt",
      bytes: TEXT_ENCODER.encode(
        "Course: CSE-1101\nStudent: Sample Student\nSubmission date: 2026-01-15"
      ),
    },
    {
      name: "assignment/lab-report.txt",
      bytes: TEXT_ENCODER.encode(
        "Experiment 01\nObservation: Sample data you can replace with your own file."
      ),
    },
    { name: "photos/passport-photo.png", bytes: png },
  ]
}

type LoadedArchive = {
  name: string
  size: number
  bytes: Uint8Array
}

type ExtractionResult = {
  files: ExtractedFile[]
  failures: ExtractionFailure[]
}

export function ZipExtractorTool() {
  const { t, language } = useTranslations()
  const [archive, setArchive] = useState<LoadedArchive | null>(null)
  const [entries, setEntries] = useState<ArchiveEntry[]>([])
  const [root, setRoot] = useState<ArchiveFolder | null>(null)
  const [skipped, setSkipped] = useState<ArchiveEntry[]>([])
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set())
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [zipping, setZipping] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [error, setError] = useState("")
  const [result, setResult] = useState<ExtractionResult | null>(null)
  const [resultSelection, setResultSelection] = useState<ReadonlySet<number>>(
    new Set()
  )
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const objectUrls = useRef<string[]>([])

  // Temporary download URLs must not outlive the tool.
  useEffect(
    () => () => {
      for (const url of objectUrls.current) URL.revokeObjectURL(url)
    },
    []
  )

  function forgetUrls() {
    for (const url of objectUrls.current) URL.revokeObjectURL(url)
    objectUrls.current = []
  }

  const text = (value: number) => localizeNumber(value, language)
  const sizeLabel = (bytes: number) => formatSize(bytes, language)
  const kindLabel = (kind: ReturnType<typeof fileKind>) =>
    t(`zipExtractor.kind.${kind}` as TranslationKey)

  const extractableIds = useMemo(
    () =>
      new Set(
        entries.filter((entry) => entry.extractable).map((entry) => entry.id)
      ),
    [entries]
  )
  const visible = useMemo(
    () => (root ? filterArchiveTree(root, query) : null),
    [root, query]
  )
  const selectedEntries = useMemo(
    () => entries.filter((entry) => selected.has(entry.id)),
    [entries, selected]
  )
  const selectedSize = useMemo(
    () => sumUncompressed(selectedEntries),
    [selectedEntries]
  )
  const folderPaths = useMemo(
    () => (root ? collectFolderPaths(root) : []),
    [root]
  )
  const selectedFolders = useMemo(
    () =>
      root
        ? selectedFolderCount(
            root,
            (id) => selected.has(id),
            (id) => extractableIds.has(id)
          )
        : 0,
    [root, selected, extractableIds]
  )

  const blocked = selectedSize > MAX_EXTRACT_BYTES
  const memoryWarning = root !== null && root.size > MEMORY_WARNING_BYTES
  const progressPercent =
    progress.total > 0
      ? Math.round((progress.done / progress.total) * 100)
      : 0
  const nestedResultFiles = result
    ? result.files.filter((file) => file.path.includes("/"))
    : []
  const selectedResultFiles = useMemo(
    () => result?.files.filter((file) => resultSelection.has(file.id)) ?? [],
    [result, resultSelection]
  )

  async function loadFile(file: File) {
    if (busy || loading || zipping) return
    setLoading(true)
    setError("")
    try {
      if (!isZipFile(file)) {
        throw new ArchiveReadError("notZip", "Not a ZIP file")
      }
      if (file.size === 0) {
        throw new ArchiveReadError("empty", "The archive file is empty")
      }
      if (file.size > MAX_ARCHIVE_BYTES) {
        throw new ArchiveReadError("tooLarge", "The archive exceeds the size limit")
      }
      const bytes = new Uint8Array(await file.arrayBuffer())
      await openArchive(bytes, file.name)
    } catch (cause) {
      setError(readErrorMessage(cause))
    } finally {
      setLoading(false)
      if (input.current) input.current.value = ""
    }
  }

  async function loadSample() {
    if (busy || loading || zipping) return
    setLoading(true)
    setError("")
    try {
      const bytes = await zipFiles(sampleEntries(), 6)
      await openArchive(bytes, "prepza-sample.zip")
    } catch {
      setError(t("zipExtractor.sampleError"))
    } finally {
      setLoading(false)
    }
  }

  /** Reads the directory, builds the preview tree and resets the selection. */
  async function openArchive(bytes: Uint8Array, name: string) {
    const list = await readArchiveEntries(bytes)
    const tree = buildArchiveTree(list)
    forgetUrls()
    setArchive({ name, size: bytes.length, bytes })
    setEntries(list)
    setRoot(tree.root)
    setSkipped(tree.skipped)
    setSelected(
      new Set(
        list.filter((entry) => entry.extractable).map((entry) => entry.id)
      )
    )
    setCollapsed(new Set())
    setQuery("")
    setResult(null)
    setResultSelection(new Set())
    setProgress({ done: 0, total: 0 })
  }

  function readErrorMessage(cause: unknown): string {
    if (cause instanceof ArchiveReadError) {
      if (cause.code === "empty") return t("zipExtractor.errorEmpty")
      if (cause.code === "tooLarge") {
        return t("zipExtractor.errorTooLarge").replace(
          "{size}",
          formatSize(MAX_ARCHIVE_BYTES, language)
        )
      }
      if (cause.code === "notZip") return t("zipExtractor.errorType")
      if (cause.code === "corrupt") return t("zipExtractor.errorCorrupt")
    }
    return t("zipExtractor.errorRead")
  }

  async function extractSelected() {
    if (!archive || busy || loading) return
    const wanted = entries.filter((entry) => selected.has(entry.id))
    if (!wanted.length) return
    setBusy(true)
    setError("")
    forgetUrls()
    setResult(null)
    setResultSelection(new Set())
    setProgress({ done: 0, total: wanted.length })
    try {
      const outcome = await extractArchiveEntries(
        archive.bytes,
        wanted,
        (done, total) => setProgress({ done, total })
      )
      setResult(outcome)
      setResultSelection(new Set(outcome.files.map((file) => file.id)))
    } catch {
      setError(t("zipExtractor.extractError"))
    } finally {
      setBusy(false)
    }
  }

  function toggleFile(id: number) {
    setSelected((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleSubtree(folder: ArchiveFolder) {
    const ids = folder.fileIds.filter((id) => extractableIds.has(id))
    const chosen = ids.length > 0 && ids.every((id) => selected.has(id))
    setSelected((previous) => {
      const next = new Set(previous)
      for (const id of ids) {
        if (chosen) next.delete(id)
        else next.add(id)
      }
      return next
    })
  }

  function toggleFolder(path: string) {
    setCollapsed((previous) => {
      const next = new Set(previous)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  function rememberUrl(url: string): string {
    objectUrls.current.push(url)
    return url
  }

  function downloadOne(file: ExtractedFile) {
    const url = rememberUrl(
      URL.createObjectURL(
        new Blob([file.bytes as Uint8Array<ArrayBuffer>], {
          type: "application/octet-stream",
        })
      )
    )
    triggerDownload(url, baseName(file.path))
  }

  async function downloadZip(files: ExtractedFile[], suffix: string) {
    if (!archive || zipping || !files.length) return
    setZipping(true)
    setError("")
    try {
      const bytes = await packExtractedFiles(files)
      const url = rememberUrl(
        URL.createObjectURL(
          new Blob([bytes as Uint8Array<ArrayBuffer>], {
            type: "application/zip",
          })
        )
      )
      triggerDownload(url, `${archiveStem(archive.name)}-${suffix}.zip`)
    } catch {
      setError(t("zipExtractor.zipError"))
    } finally {
      setZipping(false)
    }
  }

  function triggerDownload(url: string, fileName: string) {
    const link = document.createElement("a")
    link.href = url
    link.download = fileName
    link.click()
    window.setTimeout(() => {
      URL.revokeObjectURL(url)
      objectUrls.current = objectUrls.current.filter((current) => current !== url)
    }, 60_000)
  }

  function toggleResultFile(id: number) {
    setResultSelection((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function clearResult() {
    forgetUrls()
    setResult(null)
    setResultSelection(new Set())
  }

  function startOver() {
    forgetUrls()
    setArchive(null)
    setEntries([])
    setRoot(null)
    setSkipped([])
    setSelected(new Set())
    setCollapsed(new Set())
    setQuery("")
    setResult(null)
    setResultSelection(new Set())
    setError("")
    setProgress({ done: 0, total: 0 })
    if (input.current) input.current.value = ""
  }

  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    if (!busy && !loading && !zipping && event.dataTransfer.files.length) {
      void loadFile(event.dataTransfer.files[0])
    }
  }

  const dragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!busy && !loading && !zipping) setDragging(true)
  }
  const dragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDragging(false)
    }
  }

  const status = error ? (
    <p role="alert" className="flex items-start gap-1.5 text-destructive">
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      {error}
    </p>
  ) : loading ? (
    <p className="flex items-center gap-2">
      <LoaderCircle className="size-4 animate-spin" aria-hidden />
      {t("zipExtractor.loading")}
    </p>
  ) : busy ? (
    <p>
      {t("zipExtractor.extracting")
        .replace("{done}", text(progress.done))
        .replace("{total}", text(progress.total))}
    </p>
  ) : result ? (
    <p className="flex items-center gap-1.5 text-positive">
      <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
      {t("zipExtractor.extracted")}
    </p>
  ) : null

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <input
        ref={input}
        id={inputId}
        type="file"
        accept=".zip,application/zip,application/x-zip-compressed"
        aria-label={t("zipExtractor.browse")}
        className="sr-only"
        onChange={(event) => {
          if (event.currentTarget.files?.[0]) {
            void loadFile(event.currentTarget.files[0])
          }
        }}
      />

      <header className="space-y-3">
        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-muted-foreground hover:text-brand focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          <span>{t("common.backToDashboard")}</span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
            <FileArchive className="size-4" aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-semibold">{tool.name[language]}</h1>
            <p className="text-sm text-muted-foreground">
              {tool.description[language]}
            </p>
          </div>
        </div>
      </header>

      {!archive ? (
        <Card className="space-y-4">
          <div
            onDragOver={dragOver}
            onDragLeave={dragLeave}
            onDrop={drop}
            className={cn(
              "flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors",
              dragging
                ? "border-primary bg-accent"
                : "border-border bg-muted/30"
            )}
          >
            <Upload className="size-8 text-brand" aria-hidden />
            <label
              htmlFor={inputId}
              className="cursor-pointer text-sm font-medium"
            >
              {t("zipExtractor.drop")}
            </label>
            <p className="text-xs text-muted-foreground">
              {t("zipExtractor.hint")}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => input.current?.click()}
              >
                {loading ? (
                  <LoaderCircle className="animate-spin" aria-hidden />
                ) : (
                  <Upload aria-hidden />
                )}
                {t("zipExtractor.browse")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => void loadSample()}
              >
                <FileArchive aria-hidden />
                {t("zipExtractor.sample")}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {t("zipExtractor.accepted").replace(
                "{size}",
                formatSize(MAX_ARCHIVE_BYTES, language)
              )}
            </p>
          </div>
          <div aria-live="polite" className="min-h-5 text-sm">
            {status}
          </div>
        </Card>
      ) : (
        <>
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <FileArchive
                  className="size-4 shrink-0 text-brand"
                  aria-hidden
                />
                <h2
                  className="truncate text-sm font-medium"
                  title={archive.name}
                >
                  {archive.name}
                </h2>
                <Badge className="shrink-0">{sizeLabel(archive.size)}</Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={loading || busy || zipping}
                  onClick={() => input.current?.click()}
                >
                  <Upload aria-hidden />
                  {t("zipExtractor.replace")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={loading || busy || zipping}
                  onClick={startOver}
                >
                  <Trash2 aria-hidden />
                  {t("zipExtractor.remove")}
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>
                {t("zipExtractor.fileCount").replace(
                  "{count}",
                  text(entries.filter((entry) => !entry.isDirectory).length)
                )}
              </span>
              <span>
                {t("zipExtractor.folderCount").replace(
                  "{count}",
                  text(folderPaths.length)
                )}
              </span>
              <span>
                {t("zipExtractor.uncompressed")}:{" "}
                <span className="font-medium text-foreground">
                  {root ? sizeLabel(root.size) : "—"}
                </span>
              </span>
              <span>
                {t("zipExtractor.archiveSize")}:{" "}
                <span className="font-medium text-foreground">
                  {sizeLabel(archive.size)}
                </span>
              </span>
            </div>
          </Card>

          {skipped.length > 0 && (
            <div
              role="status"
              className="space-y-1 rounded-xl border border-border bg-muted/50 p-3 text-sm"
            >
              <p className="flex items-center gap-1.5 font-medium text-warning">
                <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                {t("zipExtractor.skipped")} ·{" "}
                {t("zipExtractor.fileCount").replace(
                  "{count}",
                  text(skipped.length)
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("zipExtractor.skippedReason")}
              </p>
              <ul className="space-y-0.5">
                {skipped.map((entry) => (
                  <li
                    key={`${entry.id}-${entry.path}`}
                    className="truncate text-xs text-muted-foreground"
                    title={entry.path}
                  >
                    {entry.path}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-medium">
                {t("zipExtractor.contents")}
              </h2>
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="search"
                value={query}
                disabled={busy || loading}
                aria-label={t("zipExtractor.search")}
                placeholder={t("zipExtractor.search")}
                className="pl-9"
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={
                  busy || loading || selected.size === extractableIds.size
                }
                onClick={() => setSelected(new Set(extractableIds))}
              >
                <CheckCircle2 aria-hidden />
                {t("zipExtractor.selectAll")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy || loading || selected.size === 0}
                onClick={() => setSelected(new Set())}
              >
                {t("zipExtractor.deselectAll")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy || loading || folderPaths.length === 0}
                onClick={() => setCollapsed(new Set())}
              >
                <Maximize2 aria-hidden />
                {t("zipExtractor.expandAll")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={
                  busy || loading || collapsed.size === folderPaths.length
                }
                onClick={() => setCollapsed(new Set(folderPaths))}
              >
                <Minimize2 aria-hidden />
                {t("zipExtractor.collapseAll")}
              </Button>
            </div>

            <p aria-live="polite" className="text-xs text-muted-foreground">
              {selected.size > 0
                ? t("zipExtractor.selected")
                    .replace("{files}", text(selected.size))
                    .replace("{folders}", text(selectedFolders))
                    .replace("{size}", sizeLabel(selectedSize))
                : t("zipExtractor.noneSelected")}
            </p>

            {root && root.files.length === 0 && root.folders.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("zipExtractor.empty")}
              </p>
            ) : visible && visible.files.size === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("zipExtractor.noMatches")}
              </p>
            ) : (
              root &&
              visible && (
                <ArchiveTree
                  root={root}
                  visible={visible}
                  collapsed={collapsed}
                  selected={selected}
                  extractable={extractableIds}
                  disabled={busy || loading}
                  searching={query.trim().length > 0}
                  t={t}
                  text={text}
                  sizeLabel={sizeLabel}
                  kindLabel={kindLabel}
                  onToggleFile={toggleFile}
                  onToggleFolder={toggleFolder}
                  onToggleSubtree={toggleSubtree}
                />
              )
            )}

            {memoryWarning && !blocked && root && (
              <p className="rounded-lg border border-border bg-muted/50 p-3 text-xs text-muted-foreground">
                {t("zipExtractor.expandWarning").replace(
                  "{size}",
                  sizeLabel(root.size)
                )}
              </p>
            )}
            {blocked && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
              >
                {t("zipExtractor.blocked")
                  .replace("{size}", sizeLabel(selectedSize))
                  .replace("{limit}", sizeLabel(MAX_EXTRACT_BYTES))}
              </p>
            )}

            <div className="space-y-3 border-t pt-4">
              <Button
                type="button"
                size="lg"
                disabled={
                  busy || loading || selected.size === 0 || blocked || zipping
                }
                onClick={() => void extractSelected()}
              >
                {busy ? (
                  <LoaderCircle className="animate-spin" aria-hidden />
                ) : (
                  <FileArchive aria-hidden />
                )}
                {busy
                  ? t("zipExtractor.extracting")
                      .replace("{done}", text(progress.done))
                      .replace("{total}", text(progress.total))
                  : t("zipExtractor.extract")}
              </Button>
              {busy && progress.total > 0 && (
                <div className="w-full rounded-full border border-border bg-background">
                  <div
                    role="progressbar"
                    aria-valuenow={progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={t("zipExtractor.extract")}
                    className="relative h-2 overflow-hidden bg-primary"
                  >
                    <div
                      className="absolute left-0 top-0 h-full bg-primary/60 transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}
              <div aria-live="polite" className="min-h-5 text-sm">
                {status}
              </div>
            </div>
          </Card>

          {result && (
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-medium">
                  {t("zipExtractor.results")}
                </h2>
                <span className="text-xs text-muted-foreground">
                  {t("zipExtractor.resultsSummary")
                    .replace("{count}", text(result.files.length))
                    .replace(
                      "{size}",
                      sizeLabel(
                        result.files.reduce(
                          (sum, file) => sum + file.bytes.length,
                          0
                        )
                      )
                    )}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={zipping || result.files.length === 0 || resultSelection.size === result.files.length}
                  onClick={() => setResultSelection(new Set(result.files.map((file) => file.id)))}
                >
                  {t("zipExtractor.selectAll")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={zipping || resultSelection.size === 0}
                  onClick={() => setResultSelection(new Set())}
                >
                  {t("zipExtractor.deselectAll")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={zipping || result.files.length === 0}
                  onClick={() => void downloadZip(result.files, "extracted")}
                >
                  {zipping ? (
                    <LoaderCircle className="animate-spin" aria-hidden />
                  ) : (
                    <Download aria-hidden />
                  )}
                  {t("zipExtractor.downloadAll")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={zipping || selectedResultFiles.length === 0}
                  onClick={() => void downloadZip(selectedResultFiles, "selected")}
                >
                  <Download aria-hidden />
                  {t("zipExtractor.downloadSelected")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={zipping || nestedResultFiles.length === 0}
                  onClick={() => void downloadZip(nestedResultFiles, "folders")}
                >
                  <FolderArchive aria-hidden />
                  {t("zipExtractor.downloadFolders")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={clearResult}
                >
                  {t("zipExtractor.extractAgain")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={zipping}
                  onClick={startOver}
                >
                  {t("zipExtractor.startOver")}
                </Button>
              </div>

              {result.failures.length > 0 && (
                <div className="space-y-2 rounded-xl border border-border bg-muted/50 p-3">
                  <p className="text-sm font-medium text-destructive">
                    {t("zipExtractor.failures").replace(
                      "{count}",
                      text(result.failures.length)
                    )}
                  </p>
                  <ul className="space-y-1">
                    {result.failures.map((failure) => (
                      <li
                        key={`${failure.id}-${failure.path}`}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="truncate" title={failure.path}>
                          {failure.path}
                        </span>
                        <Badge className="shrink-0">
                          {failure.reason === "unsafe"
                            ? t("zipExtractor.reasonUnsafe")
                            : failure.reason === "unsupported"
                              ? t("zipExtractor.reasonUnsupported")
                              : t("zipExtractor.reasonFailed")}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.files.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t("zipExtractor.empty")}
                </p>
              ) : (
                <ul className="max-h-[340px] space-y-1 overflow-y-auto">
                  {result.files.map((file) => {
                    const Icon = kindIcon(fileKind(file.path))
                    return (
                      <li
                        key={file.id}
                        className="flex items-center gap-2 rounded-lg border border-border bg-background p-2.5"
                      >
                        <input
                          type="checkbox"
                          checked={resultSelection.has(file.id)}
                          disabled={zipping}
                          aria-label={t("zipExtractor.selectFile").replace(
                            "{file}",
                            file.path
                          )}
                          onChange={() => toggleResultFile(file.id)}
                          className="size-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-ring"
                        />
                        <Icon
                          className="size-4 shrink-0 text-brand"
                          aria-hidden
                        />
                        <div className="min-w-0 flex-1">
                          <span
                            className="block truncate text-sm font-medium"
                            title={file.path}
                          >
                            {baseName(file.path)}
                          </span>
                          <span
                            className="block truncate text-xs text-muted-foreground"
                            title={file.path}
                          >
                            {file.path}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                          {sizeLabel(file.bytes.length)}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={t("zipExtractor.downloadFile").replace(
                            "{file}",
                            baseName(file.path)
                          )}
                          onClick={() => downloadOne(file)}
                        >
                          <Download aria-hidden />
                          <span className="hidden sm:inline">
                            {t("zipExtractor.download")}
                          </span>
                        </Button>
                      </li>
                    )
                  })}
                </ul>
              )}

              <p className="text-xs text-muted-foreground">
                {t("zipExtractor.note")}
              </p>
              <div aria-live="polite" className="min-h-5 text-sm">
                {status}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  )
}

"use client"

import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from "react"
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  File as FileIcon,
  Files,
  Fingerprint,
  LoaderCircle,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber, type TranslationKey } from "@/data/translations"
import {
  findDuplicateGroups,
  filterAndSortGroups,
  HashCancelledError,
  scanFileHashes,
  type DuplicateGroup,
  type DuplicateFilter,
  type DuplicateSort,
  type HashProgress,
  type HashedFile,
} from "@/lib/duplicate-file-finder"
import { createZipArchive, dedupeArchiveNames, MAX_CREATE_BYTES, type ZipSourceEntry } from "@/lib/zip-creator"
import { cn } from "@/lib/utils"
import type { Language } from "@/types"

type InputFile = { id: number; file: File }
type FilterMode = DuplicateFilter
type SortMode = DuplicateSort
type ScanState = "idle" | "scanning" | "complete" | "cancelled" | "error"
type ZipResult = { url: string; size: number }

const NUMBER_LOCALE: Record<Language, string> = { en: "en-US", bn: "bn-BD" }

function formatSize(bytes: number, language: Language): string {
  const value = (amount: number) => new Intl.NumberFormat(NUMBER_LOCALE[language], { maximumFractionDigits: 1 }).format(amount)
  if (bytes < 1000) return `${value(bytes)} B`
  if (bytes < 1_000_000) return `${value(bytes / 1000)} KB`
  if (bytes < 1_000_000_000) return `${value(bytes / 1_000_000)} MB`
  return `${value(bytes / 1_000_000_000)} GB`
}

function extensionOf(name: string): string {
  const leaf = name.split(/[\\/]/).pop() ?? name
  const dot = leaf.lastIndexOf(".")
  return dot > 0 && dot < leaf.length - 1 ? `.${leaf.slice(dot + 1)}` : "—"
}

export function DuplicateFileFinderTool() {
  const { t, language } = useTranslations()
  const inputId = useId()
  const input = useRef<HTMLInputElement>(null)
  const nextId = useRef(0)
  const scanController = useRef<AbortController | null>(null)
  const zipUrl = useRef<string | null>(null)
  const [items, setItems] = useState<InputFile[]>([])
  const [dragging, setDragging] = useState(false)
  const [scanState, setScanState] = useState<ScanState>("idle")
  const [scanProgress, setScanProgress] = useState<HashProgress | null>(null)
  const [hashedFiles, setHashedFiles] = useState<HashedFile[]>([])
  const [groups, setGroups] = useState<DuplicateGroup[]>([])
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const [filter, setFilter] = useState<FilterMode>("all")
  const [sort, setSort] = useState<SortMode>("name")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const [zipBusy, setZipBusy] = useState(false)
  const [zipProgress, setZipProgress] = useState(0)
  const [zipError, setZipError] = useState("")
  const [zipResult, setZipResult] = useState<ZipResult | null>(null)

  useEffect(() => () => {
    scanController.current?.abort()
    if (zipUrl.current) URL.revokeObjectURL(zipUrl.current)
  }, [])

  const exactGroups = useMemo(() => groups.filter((group) => group.kind === "exact"), [groups])
  const possibleGroups = useMemo(() => groups.filter((group) => group.kind === "possible"), [groups])
  const exactDuplicateCount = exactGroups.reduce((sum, group) => sum + Math.max(0, group.files.length - 1), 0)
  const hashErrorCount = hashedFiles.filter((item) => item.hashError).length
  const selectedItems = useMemo(() => items.filter((item) => selected.has(item.id)), [items, selected])
  const selectedSize = selectedItems.reduce((sum, item) => sum + item.file.size, 0)
  const matchFilterKey = (value: FilterMode) => `duplicateFinder.filter.${value}` as TranslationKey
  const sortKey = (value: SortMode) => `duplicateFinder.sort.${value}` as TranslationKey

  const visibleGroups = useMemo(
    () => filterAndSortGroups(groups, filter, sort, query),
    [filter, groups, query, sort]
  )

  const progressPercent = scanProgress
    ? scanProgress.bytesTotal > 0
      ? Math.min(100, Math.round(((scanProgress.bytesDone + scanProgress.fileBytesRead) / scanProgress.bytesTotal) * 100))
      : scanProgress.filesTotal > 0
        ? Math.round((scanProgress.filesDone / scanProgress.filesTotal) * 100)
        : 0
    : 0

  function clearZip() {
    if (zipUrl.current) URL.revokeObjectURL(zipUrl.current)
    zipUrl.current = null
    setZipResult(null)
    setZipProgress(0)
    setZipError("")
  }

  function invalidateScan() {
    scanController.current?.abort()
    scanController.current = null
    setScanState("idle")
    setScanProgress(null)
    setHashedFiles([])
    setGroups([])
    setExpanded(new Set())
    setSelected(new Set())
    clearZip()
  }

  function addFiles(incoming: FileList | readonly File[]) {
    if (zipBusy) return
    const additions = Array.from(incoming, (file) => ({ id: nextId.current++, file }))
    if (!additions.length) return
    invalidateScan()
    setItems((current) => [...current, ...additions])
    if (input.current) input.current.value = ""
  }

  function handlePickerChange(event: ChangeEvent<HTMLInputElement>) {
    addFiles(event.currentTarget.files ? Array.from(event.currentTarget.files) : [])
    event.currentTarget.value = ""
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    addFiles(Array.from(event.dataTransfer.files))
  }

  function removeFile(id: number) {
    if (zipBusy) return
    invalidateScan()
    setItems((current) => current.filter((item) => item.id !== id))
  }

  function clearFiles() {
    if (zipBusy) return
    invalidateScan()
    setItems([])
    if (input.current) input.current.value = ""
  }

  async function startScan() {
    if (!items.length || scanController.current || scanState === "scanning" || zipBusy) return
    clearZip()
    setSelected(new Set())
    setGroups([])
    setHashedFiles([])
    setScanProgress(null)
    setScanState("scanning")
    const controller = new AbortController()
    scanController.current = controller
    try {
      const result = await scanFileHashes(items, setScanProgress, controller.signal)
      if (scanController.current !== controller) return
      const nextGroups = findDuplicateGroups(result.files)
      setHashedFiles(result.files)
      setGroups(nextGroups)
      setExpanded(new Set(nextGroups.map((group) => group.id)))
      setScanState("complete")
    } catch (error) {
      if (scanController.current !== controller) return
      setScanState(error instanceof HashCancelledError ? "cancelled" : "error")
    } finally {
      if (scanController.current === controller) scanController.current = null
    }
  }

  function cancelScan() {
    scanController.current?.abort()
    scanController.current = null
    setScanProgress(null)
    setScanState("cancelled")
  }

  function toggleExpanded(groupId: string) {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(groupId)) next.delete(groupId)
      else next.add(groupId)
      return next
    })
  }

  function updateSelection(updater: (current: ReadonlySet<number>) => Set<number>) {
    if (zipBusy) return
    clearZip()
    setSelected(updater)
  }

  function toggleFile(id: number) {
    updateSelection((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleGroup(group: DuplicateGroup) {
    const duplicateIds = group.files.slice(1).map((item) => item.id)
    updateSelection((current) => {
      const next = new Set(current)
      const allSelected = duplicateIds.length > 0 && duplicateIds.every((id) => current.has(id))
      for (const id of duplicateIds) {
        if (allSelected) next.delete(id)
        else next.add(id)
      }
      return next
    })
  }

  function clearSelection() {
    updateSelection(() => new Set())
  }

  async function createSelectedZip() {
    if (!selectedItems.length || zipBusy) return
    clearZip()
    if (selectedSize > MAX_CREATE_BYTES) {
      setZipError(t("duplicateFinder.zipTooLarge")
        .replace("{size}", formatSize(selectedSize, language))
        .replace("{limit}", formatSize(MAX_CREATE_BYTES, language)))
      return
    }
    setZipBusy(true)
    try {
      const entries: ZipSourceEntry[] = selectedItems.map(({ file }) => ({ file, archiveName: file.name }))
      const safeEntries = dedupeArchiveNames(entries)
      const archive = await createZipArchive(safeEntries, {
        level: "store",
        onProgress: (progress) => setZipProgress(progress.percent),
      })
      const url = URL.createObjectURL(archive.blob)
      zipUrl.current = url
      setZipResult({ url, size: archive.size })
      setZipProgress(100)
    } catch {
      setZipError(t("duplicateFinder.zipError"))
    } finally {
      setZipBusy(false)
    }
  }

  function downloadZip() {
    if (!zipResult) return
    const anchor = document.createElement("a")
    anchor.href = zipResult.url
    anchor.download = "selected-files.zip"
    anchor.click()
  }

  const scanPercent = (value: number) => localizeNumber(value, language)

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Fingerprint aria-hidden="true" /></span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("duplicateFinder.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("duplicateFinder.subtitle")}</p>
        </div>
      </header>

      <nav aria-label={t("duplicateFinder.title")} className="grid gap-2 text-xs font-medium sm:grid-cols-2 lg:grid-cols-4">
        {["duplicateFinder.stepSelect", "duplicateFinder.stepScan", "duplicateFinder.stepReview", "duplicateFinder.stepDownload"].map((key) =>
          <div key={key} className="rounded-lg border border-border bg-surface px-3 py-2">{t(key as TranslationKey)}</div>
        )}
      </nav>

      <Card>
        <CardHeader>
          <CardTitle>{t("duplicateFinder.stepSelect")}</CardTitle>
          <CardDescription>{t("duplicateFinder.privacy")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <input ref={input} id={inputId} type="file" multiple className="sr-only" disabled={zipBusy} onChange={handlePickerChange} aria-label={t("duplicateFinder.choose")} />
          <div
            onDragEnter={(event) => { event.preventDefault(); setDragging(true) }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }}
            onDrop={handleDrop}
            className={cn("flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-background p-5 text-center transition-colors", dragging && "border-primary bg-primary/5")}
          >
            <Upload className="size-7 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">{t("duplicateFinder.drop")}</p>
            <Button type="button" variant="outline" disabled={zipBusy} onClick={() => input.current?.click()}>
              {items.length ? <Plus aria-hidden="true" /> : <Upload aria-hidden="true" />}
              {items.length ? t("duplicateFinder.addMore") : t("duplicateFinder.choose")}
            </Button>
          </div>

          {items.length === 0 ? <div className="flex flex-col items-center gap-2 py-3 text-center" aria-live="polite">
            <FileIcon className="size-7 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium">{t("duplicateFinder.emptyTitle")}</p>
            <p className="text-sm text-muted-foreground">{t("duplicateFinder.emptyDescription")}</p>
          </div> : <>
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="font-medium">{t("duplicateFinder.fileCount").replace("{count}", localizeNumber(items.length, language))}</span>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" disabled={scanState === "scanning" || zipBusy} onClick={() => void startScan()}>
                  {scanState === "scanning" ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Fingerprint aria-hidden="true" />}
                  {t("duplicateFinder.scan")}
                </Button>
                <Button type="button" variant="ghost" size="sm" disabled={zipBusy} onClick={clearFiles}><Trash2 aria-hidden="true" />{t("duplicateFinder.clear")}</Button>
              </div>
            </div>
            <ul className="max-h-64 space-y-2 overflow-y-auto" aria-label={t("duplicateFinder.fileCount").replace("{count}", localizeNumber(items.length, language))}>
              {items.map(({ id, file }) => <li key={id} className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-background p-3">
                <FileIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-medium">{file.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{t("duplicateFinder.extension")}: {extensionOf(file.name)} · {t("duplicateFinder.size")}: {formatSize(file.size, language)} · {t("duplicateFinder.type")}: {file.type || t("duplicateFinder.unknownType")}</p>
                </div>
                <Button type="button" variant="ghost" size="icon-sm" disabled={zipBusy} onClick={() => removeFile(id)} aria-label={t("duplicateFinder.remove").replace("{file}", file.name)}><Trash2 aria-hidden="true" /></Button>
              </li>)}
            </ul>
          </>}
        </CardContent>
      </Card>

      {scanState === "scanning" && <Card>
        <CardContent className="space-y-3 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="flex min-w-0 items-center gap-2 text-sm font-medium"><LoaderCircle className="size-4 shrink-0 animate-spin text-primary" aria-hidden="true" /><span className="break-all">{t("duplicateFinder.scanning").replace("{file}", scanProgress?.fileName ?? "…").replace("{percent}", scanPercent(progressPercent))}</span></p>
            <Button type="button" variant="outline" size="sm" onClick={cancelScan}>{t("duplicateFinder.cancel")}</Button>
          </div>
          <progress className="progress progress-primary w-full" value={progressPercent} max={100} aria-label={t("duplicateFinder.scanning").replace("{file}", scanProgress?.fileName ?? "").replace("{percent}", String(progressPercent))} />
        </CardContent>
      </Card>}

      {scanState === "cancelled" && <p role="status" className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning-foreground">{t("duplicateFinder.cancelled")}</p>}
      {scanState === "error" && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">{t("duplicateFinder.scanError")}</p>}

      {scanState === "complete" && <>
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label={t("duplicateFinder.scanComplete")}>
          <Summary label={t("duplicateFinder.groupCount")} value={localizeNumber(groups.length, language)} />
          <Summary label={t("duplicateFinder.exactGroupCount")} value={localizeNumber(exactGroups.length, language)} />
          <Summary label={t("duplicateFinder.exactCopyCount")} value={localizeNumber(exactDuplicateCount, language)} />
          <Summary label={t("duplicateFinder.possibleGroupCount")} value={localizeNumber(possibleGroups.length, language)} />
        </section>

        {hashErrorCount > 0 && <p role="status" className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning-foreground"><AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{t("duplicateFinder.hashErrors")}</p>}

        <Card>
          <CardHeader>
            <CardTitle>{t("duplicateFinder.stepReview")}</CardTitle>
            <CardDescription>{t("duplicateFinder.notDeleted")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t("duplicateFinder.filter")}>
                <select className="select w-full border-border bg-background" value={filter} onChange={(event) => setFilter(event.target.value as FilterMode)}>
                  {(["all", "exact", "possible"] as const).map((value) => <option key={value} value={value}>{t(matchFilterKey(value))}</option>)}
                </select>
              </Field>
              <Field label={t("duplicateFinder.sort")}>
                <select className="select w-full border-border bg-background" value={sort} onChange={(event) => setSort(event.target.value as SortMode)}>
                  {(["name", "size", "group"] as const).map((value) => <option key={value} value={value}>{t(sortKey(value))}</option>)}
                </select>
              </Field>
              <Field label={t("duplicateFinder.search")}>
                <span className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input className="pl-9" value={query} placeholder={t("duplicateFinder.searchPlaceholder")} onChange={(event) => setQuery(event.target.value)} />
                </span>
              </Field>
            </div>

            {visibleGroups.length === 0 ? <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <CheckCircle2 className="mx-auto size-7 text-success" aria-hidden="true" />
              <h3 className="mt-2 font-medium">{t("duplicateFinder.noMatches")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{groups.length === 0 ? t("duplicateFinder.noMatchesDescription") : query.trim() ? t("duplicateFinder.noSearchMatches") : t("duplicateFinder.noFilterMatches")}</p>
            </div> : <div className="space-y-3">
              {visibleGroups.map((group) => <DuplicateGroupCard
                key={group.id}
                group={group}
                expanded={expanded.has(group.id)}
                selected={selected}
                disabled={zipBusy}
                onExpand={() => toggleExpanded(group.id)}
                onToggleFile={toggleFile}
                onToggleGroup={() => toggleGroup(group)}
                language={language}
                t={t}
              />)}
            </div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("duplicateFinder.stepDownload")}</CardTitle>
            <CardDescription>{t("duplicateFinder.notDeleted")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">{t("duplicateFinder.selectedCount")}: {localizeNumber(selectedItems.length, language)}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t("duplicateFinder.selectedSize")}: {formatSize(selectedSize, language)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="ghost" disabled={!selected.size || zipBusy} onClick={clearSelection}>{t("duplicateFinder.clearSelection")}</Button>
                <Button type="button" disabled={!selected.size || zipBusy} onClick={() => void createSelectedZip()}>
                  {zipBusy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Files aria-hidden="true" />}
                  {zipBusy ? t("duplicateFinder.creatingZip").replace("{percent}", localizeNumber(zipProgress, language)) : t("duplicateFinder.downloadZip")}
                </Button>
              </div>
            </div>
            {zipBusy && <progress className="progress progress-primary w-full" value={zipProgress} max={100} aria-label={t("duplicateFinder.creatingZip").replace("{percent}", String(zipProgress))} />}
            {zipError && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">{zipError}</p>}
            {zipResult && <div role="status" className="flex flex-col gap-3 rounded-lg border border-success/30 bg-success/10 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-success-foreground">{t("duplicateFinder.zipReady")}</p>
                <p className="mt-1 text-sm text-muted-foreground">{formatSize(zipResult.size, language)}</p>
              </div>
              <Button type="button" variant="outline" onClick={downloadZip}><Download aria-hidden="true" />{t("duplicateFinder.download")}</Button>
            </div>}
          </CardContent>
        </Card>
      </>}
    </main>
  )
}

function Summary({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-border bg-background p-4 shadow-sm">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="mt-2 text-lg font-semibold tabular-nums">{value}</p>
  </div>
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">{label}{children}</label>
}

function DuplicateGroupCard({
  group,
  expanded,
  selected,
  disabled,
  onExpand,
  onToggleFile,
  onToggleGroup,
  language,
  t,
}: {
  group: DuplicateGroup
  expanded: boolean
  selected: ReadonlySet<number>
  disabled: boolean
  onExpand: () => void
  onToggleFile: (id: number) => void
  onToggleGroup: () => void
  language: Language
  t: (key: TranslationKey) => string
}) {
  const isExact = group.kind === "exact"
  const duplicateIds = group.files.slice(1).map((item) => item.id)
  const allDuplicatesSelected = duplicateIds.length > 0 && duplicateIds.every((id) => selected.has(id))
  const value = (amount: number) => new Intl.NumberFormat(NUMBER_LOCALE[language], { maximumFractionDigits: 1 }).format(amount)

  return <section className={cn("overflow-hidden rounded-xl border", isExact ? "border-success/30 bg-success/5" : "border-warning/40 bg-warning/5")}>
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <button type="button" className="flex min-w-0 flex-1 items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-ring" onClick={onExpand} aria-expanded={expanded}>
        <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg", isExact ? "bg-success/10 text-success" : "bg-warning/10 text-warning-foreground")}>
          {expanded ? <ChevronDown className="size-4" aria-hidden="true" /> : <ChevronRight className="size-4" aria-hidden="true" />}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold">{t(isExact ? "duplicateFinder.exactTitle" : "duplicateFinder.possibleTitle")}</span>
          <span className="mt-1 block text-xs text-muted-foreground">{t("duplicateFinder.groupFiles").replace("{count}", value(group.files.length))} · {formatSize(group.files[0]?.file.size ?? 0, language)}</span>
          {!isExact && <span className="mt-2 flex flex-wrap gap-1.5">{group.reasons.map((reason) => <span key={reason} className="badge badge-warning badge-sm">{t(`duplicateFinder.reason.${reason}` as TranslationKey)}</span>)}</span>}
        </span>
      </button>
      <Button type="button" variant="outline" size="sm" disabled={disabled || duplicateIds.length === 0} onClick={onToggleGroup}>
        {allDuplicatesSelected ? t("duplicateFinder.deselectGroup") : t("duplicateFinder.selectGroup")}
      </Button>
    </div>

    {expanded && <div className="space-y-3 border-t border-border/70 p-3 sm:p-4">
      <p className={cn("text-sm", isExact ? "text-success-foreground" : "text-warning-foreground")}>
        {t(isExact ? "duplicateFinder.exactDescription" : "duplicateFinder.possibleDescription")}
      </p>
      {isExact && group.hash && <div className="rounded-lg border border-success/20 bg-background/70 p-3">
        <p className="mb-1 text-xs font-medium text-muted-foreground">{t("duplicateFinder.hash")}</p>
        <code className="break-all text-xs">{group.hash}</code>
      </div>}
      <ul className="space-y-2">
        {group.files.map((item, index) => {
          const isReference = index === 0
          return <li key={item.id} className="flex min-w-0 items-start gap-3 rounded-lg border border-border bg-background p-3">
            <input type="checkbox" className="checkbox checkbox-primary checkbox-sm mt-1" checked={selected.has(item.id)} disabled={disabled} onChange={() => onToggleFile(item.id)} aria-label={`${t(isReference ? "duplicateFinder.reference" : isExact ? "duplicateFinder.duplicate" : "duplicateFinder.possibleCopy")}: ${item.file.name}`} />
            <FileIcon className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="break-all text-sm font-medium">{item.file.name}</p>
                <span className={cn("badge badge-sm", isReference ? "badge-neutral" : isExact ? "badge-success" : "badge-warning")}>
                  {t(isReference ? "duplicateFinder.reference" : isExact ? "duplicateFinder.duplicate" : "duplicateFinder.possibleCopy")}
                </span>
                {item.hashError && <span className="badge badge-error badge-sm">{t("duplicateFinder.hashErrorShort")}</span>}
              </div>
              <p className="mt-1 break-all text-xs text-muted-foreground">{t("duplicateFinder.extension")}: {extensionOf(item.file.name)} · {t("duplicateFinder.size")}: {formatSize(item.file.size, language)} · {t("duplicateFinder.type")}: {item.file.type || t("duplicateFinder.unknownType")}</p>
            </div>
          </li>
        })}
      </ul>
    </div>}
  </section>
}

"use client"

import { useEffect, useId, useRef, useState, type DragEvent } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowLeft,
  Archive,
  CheckCircle2,
  Download,
  File,
  FolderArchive,
  LoaderCircle,
  Plus,
  Trash2,
  Upload,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getTool } from "@/data/tools"
import {
  archiveNameFor,
  compressionPercent,
  COMPRESSION_LEVELS,
  createZipArchive,
  dedupeArchiveNames,
  type CompressionLevel,
  type ZipSourceEntry,
} from "@/lib/zip-creator"
import { cn } from "@/lib/utils"
import type { Language } from "@/types"

const tool = getTool("zip-creator")

const DEFAULT_ARCHIVE_NAME = "archive.zip"

function formatSize(bytes: number, language: Language): string {
  const text = (value: number) => localizeNumber(value, language)
  if (bytes < 1024) return `${text(bytes)} B`
  if (bytes < 1048576) return `${text(Number((bytes / 1024).toFixed(1)))} KB`
  return `${text(Number((bytes / 1048576).toFixed(1)))} MB`
}

function fileTypeLabel(file: File): string {
  if (file.type) return file.type
  const dot = file.name.lastIndexOf(".")
  return dot > 0 ? file.name.slice(dot + 1).toUpperCase() : "File"
}

function ensureZipExtension(name: string): string {
  const trimmed =
    name.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_") ||
    DEFAULT_ARCHIVE_NAME
  return trimmed.toLowerCase().endsWith(".zip")
    ? trimmed
    : `${trimmed}.zip`
}

type Item = { id: number; file: File; archiveName: string }

type ZipResult = {
  fileName: string
  originalSize: number
  zipSize: number
  entryCount: number
  savingsPercent: number | null
  url: string
}

export function ZipCreatorTool() {
  const { t, language } = useTranslations()
  const [items, setItems] = useState<Item[]>([])
  const [result, setResult] = useState<ZipResult | null>(null)
  const [archiveName, setArchiveName] = useState(DEFAULT_ARCHIVE_NAME)
  const [level, setLevel] = useState<CompressionLevel>("normal")
  const [busy, setBusy] = useState(false)
  const [adding, setAdding] = useState(false)
  const [progress, setProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState("")
  const [renames, setRenames] = useState<{ from: string; to: string }[]>([])
  const input = useRef<HTMLInputElement>(null)
  const folderInput = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const levelGroupName = useId()
  const resultUrl = useRef<string | null>(null)
  const nextId = useRef(0)

  // Revoke the temporary download URL on unmount.
  useEffect(
    () => () => {
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current)
    },
    []
  )

  const originalTotalSize = items.reduce(
    (sum, item) => sum + item.file.size,
    0
  )
  const text = (value: number) => localizeNumber(value, language)

  function clearResult() {
    if (resultUrl.current) {
      URL.revokeObjectURL(resultUrl.current)
      resultUrl.current = null
    }
    setResult(null)
    setProgress(0)
    setError("")
    setRenames([])
  }

  function clear() {
    setItems([])
    clearResult()
    setArchiveName(DEFAULT_ARCHIVE_NAME)
    setLevel("normal")
    if (input.current) input.current.value = ""
    if (folderInput.current) folderInput.current.value = ""
  }

  function removeItem(itemId: number) {
    setItems((previous) => previous.filter((item) => item.id !== itemId))
    clearResult()
  }

  async function add(incoming: FileList | File[]) {
    if (busy || adding) return
    const list = Array.from(incoming)
    if (!list.length) return
    setAdding(true)
    setError("")
    try {
      const added: Item[] = list.map((file) => ({
        id: nextId.current++,
        file,
        archiveName: archiveNameFor(file),
      }))
      setItems((previous) => [...previous, ...added])
      clearResult()
    } finally {
      setAdding(false)
      if (input.current) input.current.value = ""
    }
  }

  async function createZip() {
    if (!items.length || busy || adding) return
    setBusy(true)
    clearResult()
    try {
      const sources: ZipSourceEntry[] = items.map((item) => ({
        file: item.file,
        archiveName: item.archiveName,
      }))
      const deduped = dedupeArchiveNames(sources)
      const changed = deduped.flatMap((entry, index) =>
        entry.archiveName === sources[index].archiveName
          ? []
          : [{ from: sources[index].archiveName, to: entry.archiveName }]
      )
      setRenames(changed)

      const archive = await createZipArchive(deduped, {
        level,
        onProgress: (event) => {
          setProgress(Math.min(99, Math.round((event.percent / 100) * 99)))
        },
      })

      const fileName = ensureZipExtension(archiveName)
      const savings = compressionPercent(originalTotalSize, archive.size)
      const url = URL.createObjectURL(archive.blob)
      resultUrl.current = url
      setResult({
        fileName,
        originalSize: originalTotalSize,
        zipSize: archive.size,
        entryCount: archive.entryCount,
        savingsPercent: savings,
        url,
      })
      setProgress(100)
    } catch {
      setError(t("zipCreator.errorCreate"))
    } finally {
      setBusy(false)
    }
  }

  function downloadZip() {
    if (!result || busy) return
    const link = document.createElement("a")
    link.href = result.url
    link.download = result.fileName
    link.click()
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

  const status = error ? (
    <p role="alert" className="text-destructive">
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      {error}
    </p>
  ) : busy ? (
    <p>{t("zipCreator.creating")}</p>
  ) : adding ? (
    <p>{t("zipCreator.adding")}</p>
  ) : result ? (
    <p className="text-positive">
      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      {t("zipCreator.ready")}
    </p>
  ) : null

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <input
        ref={input}
        id={inputId}
        type="file"
        multiple
        className="sr-only"
        onChange={(event) => {
          if (event.currentTarget.files) void add(event.currentTarget.files)
        }}
      />
      <input
        ref={folderInput}
        type="file"
        multiple
        // Chromium and Safari expose directory files with webkitRelativePath.
        webkitdirectory=""
        className="sr-only"
        aria-label={t("zipCreator.chooseFolder")}
        onChange={(event) => {
          if (event.currentTarget.files) void add(event.currentTarget.files)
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
            <Archive className="size-4" aria-hidden />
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
            <label htmlFor={inputId} className="cursor-pointer text-sm font-medium">
              {t("zipCreator.drop")}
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
              {t("zipCreator.browse")}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={adding}
              onClick={() => folderInput.current?.click()}
            >
              <FolderArchive aria-hidden />
              {t("zipCreator.chooseFolder")}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t("zipCreator.privacyNote")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("zipCreator.memoryNote")}
            </p>
          </div>
          <div aria-live="polite" className="min-h-5 text-sm">
            {status}
          </div>
        </Card>
      ) : (
        <>
          <Card>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium">
                  {t("zipCreator.added")}
                </h2>
                <span className="text-xs text-muted-foreground">
                  {t("zipCreator.total").replace("{count}", text(items.length))}{" · "}
                  {formatSize(originalTotalSize, language)}
                </span>
              </div>
              <ul className="space-y-1 max-h-[340px] overflow-y-auto">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-2 rounded-lg border border-border bg-background p-2.5"
                  >
                    <File className="size-4 shrink-0 text-brand" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <span
                        className="block truncate text-sm font-medium"
                        title={item.file.name}
                      >
                        {item.file.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {fileTypeLabel(item.file)} ·
                        {formatSize(item.file.size, language)}
                      </span>
                      {item.archiveName.includes("/") && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {item.archiveName}
                        </span>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy || adding}
                      aria-label={t("zipCreator.remove").replace(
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
              {renames.length > 0 && (
                <div className="rounded-lg border border-border/50 bg-muted/50 p-2 text-xs text-muted-foreground">
                  {t("zipCreator.renamed").replace("{count}", text(renames.length))}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy || adding}
                  onClick={() => input.current?.click()}
                >
                  <Plus aria-hidden />
                  {t("zipCreator.addMore")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy || adding}
                  onClick={() => folderInput.current?.click()}
                >
                  <FolderArchive aria-hidden />
                  {t("zipCreator.chooseFolder")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={busy || adding}
                  onClick={clear}
                >
                  {t("zipCreator.clear")}
                </Button>
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-3">
              <label htmlFor={`${inputId}-archive-name`} className="flex items-center gap-2 text-sm font-medium">
                {t("zipCreator.archiveName")}
              </label>
              <Input
                id={`${inputId}-archive-name`}
                value={archiveName}
                disabled={busy || adding}
                placeholder={DEFAULT_ARCHIVE_NAME}
                onChange={(event) => setArchiveName(event.target.value)}
              />
              <fieldset disabled={busy || adding} className="space-y-2 border-t pt-3">
                <legend className="text-sm font-medium">
                  {t("zipCreator.compression")}
                </legend>
                <div className="space-y-2 pt-1">
                  {COMPRESSION_LEVELS.map((option) => (
                    <label key={option.id} className="relative block cursor-pointer">
                      <input
                        type="radio"
                        name={levelGroupName}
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
                          {t(option.labelKey)}
                          {level === option.id && (
                            <CheckCircle2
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

              <div className="border-t pt-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t("zipCreator.originalSize")}
                  </span>
                  <span className="font-medium">
                    {formatSize(originalTotalSize, language)}
                  </span>
                </div>
                {result && (
                  <>
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="text-muted-foreground">
                        {t("zipCreator.archiveName")}
                      </span>
                      <span className="truncate font-medium" title={result.fileName}>
                        {result.fileName}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {t("zipCreator.archiveEntries")}
                      </span>
                      <span className="font-medium">
                        {text(result.entryCount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {t("zipCreator.resultSize")}
                      </span>
                      <span className="font-medium">
                        {formatSize(result.zipSize, language)}
                      </span>
                    </div>
                    {result.savingsPercent !== null && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          {t("zipCreator.savings")}
                        </span>
                        <span className="font-medium text-positive">
                          {t("zipCreator.saved")
                            .replace(
                              "{size}",
                              formatSize(
                                result.originalSize - result.zipSize,
                                language
                              )
                            )
                            .replace("{percent}", text(result.savingsPercent))}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>

              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={!items.length || busy || adding}
                onClick={() => void createZip()}
              >
                {busy ? (
                  <LoaderCircle className="animate-spin" aria-hidden />
                ) : (
                  <Archive className="size-4" aria-hidden />
                )}
                {busy ? t("zipCreator.creating") : t("zipCreator.create")}
              </Button>

              {result && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    disabled={busy}
                    onClick={() => void downloadZip()}
                  >
                    <Download aria-hidden />
                    {t("zipCreator.download")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={busy || adding}
                    onClick={clearResult}
                  >
                    {t("zipCreator.createAnother")}
                  </Button>
                </div>
              )}
            </div>
          </Card>

          <div aria-live="polite" className="min-h-5 text-sm">
            {status}
          </div>
          {progress > 0 && progress < 100 && busy && (
            <div
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t("zipCreator.creating")}
              className="h-2 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}

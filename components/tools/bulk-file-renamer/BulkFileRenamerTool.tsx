"use client"

import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from "react"
import { AlertTriangle, CheckCircle2, Download, File as FileIcon, Files, LoaderCircle, Plus, Trash2, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber, type TranslationKey } from "@/data/translations"
import { canDownloadRenamedFiles, DEFAULT_RENAME_SETTINGS, previewBulkRenames, type RenameSettings } from "@/lib/bulk-file-renamer"
import { createZipArchive, MAX_CREATE_BYTES, type ZipSourceEntry } from "@/lib/zip-creator"
import { cn } from "@/lib/utils"
import type { Language } from "@/types"

type Item = { id: number; file: File }
type ArchiveResult = { url: string; size: number; fileName: string }

const MODE_VALUES = ["custom", "sequence", "prefix", "suffix", "replace"] as const
const CASE_VALUES = ["preserve", "lowercase", "uppercase", "titlecase"] as const
const SPACE_VALUES = ["preserve", "remove", "hyphen", "underscore"] as const
const NUMBER_LOCALE: Record<Language, string> = { en: "en-US", bn: "bn-BD" }

function formatSize(bytes: number, language: Language): string {
  const value = (amount: number) => new Intl.NumberFormat(NUMBER_LOCALE[language], { maximumFractionDigits: 1 }).format(amount)
  if (bytes < 1000) return `${value(bytes)} B`
  if (bytes < 1_000_000) return `${value(bytes / 1000)} KB`
  if (bytes < 1_000_000_000) return `${value(bytes / 1_000_000)} MB`
  return `${value(bytes / 1_000_000_000)} GB`
}

export function BulkFileRenamerTool() {
  const { t, language } = useTranslations()
  const inputId = useId()
  const input = useRef<HTMLInputElement>(null)
  const nextId = useRef(0)
  const resultUrl = useRef<string | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [settings, setSettings] = useState<RenameSettings>(DEFAULT_RENAME_SETTINGS)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState("")
  const [result, setResult] = useState<ArchiveResult | null>(null)

  useEffect(() => () => {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current)
  }, [])

  const previews = useMemo(
    () => previewBulkRenames(items.map(({ file }) => ({ name: file.name })), settings),
    [items, settings]
  )
  const totalSize = useMemo(() => items.reduce((total, item) => total + item.file.size, 0), [items])
  const ready = canDownloadRenamedFiles(previews)

  function clearResult() {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current)
    resultUrl.current = null
    setResult(null)
    setProgress(0)
    setError("")
  }

  function addFiles(incoming: FileList | File[]) {
    if (busy) return
    const added = Array.from(incoming, (file) => ({ id: nextId.current++, file }))
    if (!added.length) return
    clearResult()
    setItems((current) => [...current, ...added])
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

  function update<K extends keyof RenameSettings>(key: K, value: RenameSettings[K]) {
    if (busy) return
    clearResult()
    setSettings((current) => ({ ...current, [key]: value }))
  }

  function removeFile(id: number) {
    if (busy) return
    clearResult()
    setItems((current) => current.filter((item) => item.id !== id))
  }

  function clearAll() {
    if (busy) return
    clearResult()
    setItems([])
    if (input.current) input.current.value = ""
  }

  async function createArchive() {
    if (!ready || busy || !items.length) return
    clearResult()
    setError("")
    if (totalSize > MAX_CREATE_BYTES) {
      setError(t("bulkRenamer.errorTooLarge")
        .replace("{size}", formatSize(totalSize, language))
        .replace("{limit}", formatSize(MAX_CREATE_BYTES, language)))
      return
    }

    setBusy(true)
    try {
      const sources: ZipSourceEntry[] = items.map((item, index) => {
        const preview = previews[index]
        if (!preview || preview.error || preview.duplicate) throw new Error("Invalid output names")
        return { file: item.file, archiveName: preview.proposedName }
      })
      const archive = await createZipArchive(sources, {
        level: "store",
        onProgress: (event) => setProgress(event.percent),
      })
      const url = URL.createObjectURL(archive.blob)
      resultUrl.current = url
      setResult({ url, size: archive.size, fileName: "renamed-files.zip" })
      setProgress(100)
    } catch {
      setError(t("bulkRenamer.error"))
    } finally {
      setBusy(false)
    }
  }

  function downloadArchive() {
    if (!result) return
    const anchor = document.createElement("a")
    anchor.href = result.url
    anchor.download = result.fileName
    anchor.click()
  }

  const modeKey = (value: (typeof MODE_VALUES)[number]) => `bulkRenamer.mode.${value}` as TranslationKey
  const caseKey = (value: (typeof CASE_VALUES)[number]) => `bulkRenamer.case.${value}` as TranslationKey
  const spaceKey = (value: (typeof SPACE_VALUES)[number]) => `bulkRenamer.spaces.${value}` as TranslationKey

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Files aria-hidden="true" /></span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("bulkRenamer.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("bulkRenamer.subtitle")}</p>
        </div>
      </header>

      <nav aria-label={t("bulkRenamer.title")} className="grid gap-2 text-xs font-medium sm:grid-cols-2 lg:grid-cols-4">
        {["bulkRenamer.stepSelect", "bulkRenamer.stepPattern", "bulkRenamer.stepPreview", "bulkRenamer.stepDownload"].map((key) =>
          <div key={key} className="rounded-lg border border-border bg-surface px-3 py-2">{t(key as TranslationKey)}</div>
        )}
      </nav>

      <Card>
        <CardHeader>
          <CardTitle>{t("bulkRenamer.stepSelect")}</CardTitle>
          <CardDescription>{t("bulkRenamer.emptyDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <input ref={input} id={inputId} type="file" multiple className="sr-only" disabled={busy} onChange={handlePickerChange} aria-label={t("bulkRenamer.choose")} />
          <div
            onDragEnter={(event) => { event.preventDefault(); setDragging(true) }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }}
            onDrop={handleDrop}
            className={cn("flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-background p-5 text-center transition-colors", dragging && "border-primary bg-primary/5")}
          >
            <Upload className="size-7 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">{t("bulkRenamer.drop")}</p>
            <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>
              {items.length ? <Plus aria-hidden="true" /> : <Upload aria-hidden="true" />}
              {items.length ? t("bulkRenamer.addMore") : t("bulkRenamer.choose")}
            </Button>
          </div>
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-3 text-center" aria-live="polite">
              <FileIcon className="size-7 text-muted-foreground" aria-hidden="true" />
              <p className="font-medium">{t("bulkRenamer.emptyTitle")}</p>
              <p className="text-sm text-muted-foreground">{t("bulkRenamer.emptyDescription")}</p>
            </div>
          ) : <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="font-medium">{t("bulkRenamer.fileCount").replace("{count}", localizeNumber(items.length, language))}</span>
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={clearAll}><Trash2 aria-hidden="true" />{t("bulkRenamer.clear")}</Button>
          </div>}
        </CardContent>
      </Card>

      {items.length > 0 && <>
        <Card>
          <CardHeader>
            <CardTitle>{t("bulkRenamer.stepPattern")}</CardTitle>
            <CardDescription>{t("bulkRenamer.originalsNote")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <fieldset disabled={busy} className="space-y-5">
            <Field label={t("bulkRenamer.mode")}>
              <select className="select w-full border-border bg-background" value={settings.mode} onChange={(event) => update("mode", event.target.value as RenameSettings["mode"])}>
                {MODE_VALUES.map((mode) => <option key={mode} value={mode}>{t(modeKey(mode))}</option>)}
              </select>
            </Field>

            {(settings.mode === "custom" || settings.mode === "sequence") && <Field label={t("bulkRenamer.baseName")}>
              <Input value={settings.baseName} placeholder={t("bulkRenamer.basePlaceholder")} onChange={(event) => update("baseName", event.target.value)} />
            </Field>}
            {settings.mode === "sequence" && <div className="grid gap-4 sm:grid-cols-3">
              <Field label={t("bulkRenamer.startNumber")}><Input type="number" min={0} step={1} value={settings.startNumber} onChange={(event) => update("startNumber", Number(event.target.value))} /></Field>
              <Field label={t("bulkRenamer.digits")}><Input type="number" min={1} max={12} step={1} value={settings.digits} onChange={(event) => update("digits", Number(event.target.value))} /></Field>
              <Field label={t("bulkRenamer.separator")}><Input value={settings.separator} onChange={(event) => update("separator", event.target.value)} /></Field>
            </div>}
            {settings.mode === "prefix" && <Field label={t("bulkRenamer.prefix")}><Input value={settings.prefix} onChange={(event) => update("prefix", event.target.value)} /></Field>}
            {settings.mode === "suffix" && <Field label={t("bulkRenamer.suffix")}><Input value={settings.suffix} onChange={(event) => update("suffix", event.target.value)} /></Field>}
            {settings.mode === "replace" && <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("bulkRenamer.find")}><Input value={settings.findText} onChange={(event) => update("findText", event.target.value)} /></Field>
              <Field label={t("bulkRenamer.replaceWith")}><Input value={settings.replaceText} onChange={(event) => update("replaceText", event.target.value)} /></Field>
            </div>}

            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium">
              <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={settings.addDate} onChange={(event) => update("addDate", event.target.checked)} />
              {t("bulkRenamer.addDate")}
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("bulkRenamer.case")}>
                <select className="select w-full border-border bg-background" value={settings.letterCase} onChange={(event) => update("letterCase", event.target.value as RenameSettings["letterCase"])}>
                  {CASE_VALUES.map((value) => <option key={value} value={value}>{t(caseKey(value))}</option>)}
                </select>
              </Field>
              <Field label={t("bulkRenamer.spaces")}>
                <select className="select w-full border-border bg-background" value={settings.spaces} onChange={(event) => update("spaces", event.target.value as RenameSettings["spaces"])}>
                  {SPACE_VALUES.map((value) => <option key={value} value={value}>{t(spaceKey(value))}</option>)}
                </select>
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("bulkRenamer.extensionMode")}>
                <select className="select w-full border-border bg-background" value={settings.extensionMode} onChange={(event) => update("extensionMode", event.target.value as RenameSettings["extensionMode"])}>
                  <option value="preserve">{t("bulkRenamer.extension.preserve")}</option>
                  <option value="change">{t("bulkRenamer.extension.change")}</option>
                </select>
              </Field>
              {settings.extensionMode === "change" && <Field label={t("bulkRenamer.newExtension")}>
                <Input value={settings.newExtension} onChange={(event) => update("newExtension", event.target.value)} />
                <span className="text-xs text-muted-foreground">{t("bulkRenamer.extensionNote")}</span>
              </Field>}
            </div>
            </fieldset>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("bulkRenamer.stepPreview")}</CardTitle>
            <CardDescription>{t("bulkRenamer.preview")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="hidden grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] gap-3 px-3 text-xs font-semibold text-muted-foreground md:grid">
              <span>{t("bulkRenamer.originalName")}</span><span aria-hidden="true" /><span>{t("bulkRenamer.newName")}</span><span aria-hidden="true" />
            </div>
            <ul className="space-y-2">
              {items.map(({ id, file }, index) => {
                const preview = previews[index]
                if (!preview) return null
                const invalidKey = preview.error === "invalidExtension" ? "bulkRenamer.invalid.extension"
                  : preview.error === "invalidFilename" ? "bulkRenamer.invalid.filename"
                  : preview.error === "tooLong" ? "bulkRenamer.invalid.tooLong"
                  : "bulkRenamer.invalid.empty"
                const statusKey = preview.duplicate ? "bulkRenamer.conflict" : preview.error ? invalidKey : preview.sanitized ? "bulkRenamer.sanitized" : "bulkRenamer.valid"
                const flagged = preview.duplicate || Boolean(preview.error)
                const leaf = file.name.split(/[\\/]/).pop() ?? file.name
                const dot = leaf.lastIndexOf(".")
                const extension = dot > 0 ? `.${leaf.slice(dot + 1)}` : "—"
                return <li key={id} className={cn("grid gap-3 rounded-lg border p-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] md:items-center", flagged ? "border-warning/50 bg-warning/5" : "border-border bg-background")}>
                  <div className="min-w-0">
                    <p className="mb-1 text-[11px] font-semibold text-muted-foreground md:hidden">{t("bulkRenamer.originalName")}</p>
                    <p className="break-all text-sm font-medium">{file.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{t("bulkRenamer.extension")}: {extension} · {t("bulkRenamer.type")}: {file.type || t("bulkRenamer.unknownType")}</p>
                  </div>
                  <span className="hidden text-muted-foreground md:block" aria-hidden="true">→</span>
                  <div className="min-w-0">
                    <p className="mb-1 text-[11px] font-semibold text-muted-foreground md:hidden">{t("bulkRenamer.newName")}</p>
                    <p className="break-all text-sm font-medium">{preview.proposedName || "—"}</p>
                    <p className={cn("mt-1 flex items-start gap-1.5 text-xs", flagged ? "text-warning-foreground" : preview.sanitized ? "text-warning-foreground" : "text-success-foreground")}>
                      {flagged ? <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> : <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />}
                      {t(statusKey as TranslationKey)}
                    </p>
                  </div>
                  <Button type="button" variant="ghost" size="icon-sm" className="justify-self-end md:col-start-4 md:row-start-1" disabled={busy} onClick={() => removeFile(id)} aria-label={t("bulkRenamer.remove").replace("{file}", file.name)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </li>
              })}
            </ul>

            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">{t("bulkRenamer.originalsNote")}</p>
              <Button type="button" className="min-h-10" onClick={() => void createArchive()} disabled={!ready || busy}>
                {busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Files aria-hidden="true" />}
                {busy ? t("bulkRenamer.creating").replace("{percent}", localizeNumber(progress, language)) : t("bulkRenamer.create")}
              </Button>
            </div>
            {!ready && <p role="status" className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-sm text-warning-foreground"><AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{t("bulkRenamer.blocked")}</p>}
            {busy && <progress className="progress progress-primary w-full" value={progress} max={100} aria-label={t("bulkRenamer.creating").replace("{percent}", String(progress))} />}
            {error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
            {result && <div role="status" className="flex flex-col gap-3 rounded-lg border border-success/30 bg-success/10 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-success-foreground">{t("bulkRenamer.ready")}</p>
                <p className="mt-1 text-sm text-muted-foreground">{result.fileName} · {formatSize(result.size, language)}</p>
              </div>
              <Button type="button" variant="outline" onClick={downloadArchive}><Download aria-hidden="true" />{t("bulkRenamer.download")}</Button>
            </div>}
          </CardContent>
        </Card>
      </>}

      <p className="text-center text-xs text-muted-foreground">{t("bulkRenamer.originalsNote")}</p>
    </main>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">{label}{children}</label>
}

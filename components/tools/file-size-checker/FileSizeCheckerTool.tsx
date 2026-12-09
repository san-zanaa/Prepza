"use client"

import { useId, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react"
import { File as FileIcon, Files, Plus, Trash2, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber, type TranslationKey } from "@/data/translations"
import { sizeBreakdown, sortFiles, summarizeSizes, type SizeSystem, type SortMode } from "@/lib/file-size-checker"
import { cn } from "@/lib/utils"
import type { Language } from "@/types"

type SelectedFile = { id: number; file: File }

const NUMBER_LOCALE: Record<Language, string> = { en: "en-US", bn: "bn-BD" }

function numberText(value: number, language: Language, precision = 2): string {
  if (value > 0 && value < 0.01) return `<${localizeNumber(0.01, language)}`
  return new Intl.NumberFormat(NUMBER_LOCALE[language], { maximumFractionDigits: precision }).format(value)
}

function adaptiveSize(bytes: number, system: SizeSystem, language: Language): string {
  const breakdown = sizeBreakdown(bytes, system)
  const item = breakdown.find((entry) => entry.value < (system === "decimal" ? 1000 : 1024))
  const selected = item ?? breakdown[breakdown.length - 1]
  return `${numberText(selected.value, language)} ${selected.unit}`
}

function extensionOf(name: string): string {
  const leafName = name.split(/[\\/]/).pop() ?? name
  const dot = leafName.lastIndexOf(".")
  return dot > 0 && dot < leafName.length - 1 ? leafName.slice(dot + 1).toUpperCase() : "—"
}

export function FileSizeCheckerTool() {
  const { t, language } = useTranslations()
  const inputId = useId()
  const input = useRef<HTMLInputElement>(null)
  const nextId = useRef(0)
  const [files, setFiles] = useState<SelectedFile[]>([])
  const [unitSystem, setUnitSystem] = useState<SizeSystem>("decimal")
  const [sortMode, setSortMode] = useState<SortMode>("name")
  const [dragging, setDragging] = useState(false)

  function addFiles(incoming: FileList | readonly File[]) {
    const added = Array.from(incoming, (file) => ({ id: nextId.current++, file }))
    if (added.length) setFiles((current) => [...current, ...added])
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    addFiles(event.dataTransfer.files)
  }

  function removeFile(id: number) {
    setFiles((current) => current.filter((item) => item.id !== id))
  }

  function handlePickerChange(event: ChangeEvent<HTMLInputElement>) {
    addFiles(event.currentTarget.files ?? [])
    event.currentTarget.value = ""
  }

  const orderedFiles = useMemo(
    () => sortFiles(files.map(({ id, file }) => ({ id, file, name: file.name, size: file.size })), sortMode),
    [files, sortMode]
  )
  const summary = useMemo(() => summarizeSizes(files.map(({ file }) => file.size)), [files])
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Files aria-hidden="true" /></span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("fileSizeChecker.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("fileSizeChecker.subtitle")}</p>
        </div>
      </header>

      <section className="card card-border bg-background">
        <div className="card-body gap-4 p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">{t("fileSizeChecker.privacy")}</p>
          <input ref={input} id={inputId} type="file" multiple className="sr-only" onChange={handlePickerChange} aria-label={t("fileSizeChecker.pick")} />
          <div
            onDragEnter={(event) => { event.preventDefault(); setDragging(true) }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }}
            onDrop={handleDrop}
            className={cn("flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-surface p-5 text-center transition-colors", dragging && "border-primary bg-primary/5")}
          >
            <Upload className="size-7 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">{t("fileSizeChecker.drop")}</p>
            <Button type="button" variant="outline" onClick={() => input.current?.click()}>
              {files.length ? <Plus aria-hidden="true" /> : <Upload aria-hidden="true" />}
              {t("fileSizeChecker.pick")}
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              {t("fileSizeChecker.units")}
              <select className="select w-full border-border bg-background" value={unitSystem} onChange={(event) => setUnitSystem(event.target.value as SizeSystem)}>
                <option value="decimal">{t("fileSizeChecker.decimal")}</option>
                <option value="binary">{t("fileSizeChecker.binary")}</option>
              </select>
            </label>
            {files.length > 0 && <label className="flex flex-col gap-1.5 text-sm font-medium">
              {t("fileSizeChecker.sort")}
              <select className="select w-full border-border bg-background" value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)}>
                <option value="name">{t("fileSizeChecker.sortName")}</option>
                <option value="smallest">{t("fileSizeChecker.sortSmallest")}</option>
                <option value="largest">{t("fileSizeChecker.sortLargest")}</option>
              </select>
            </label>}
          </div>
        </div>
      </section>

      {files.length === 0 ? (
        <section className="card card-border bg-background" aria-live="polite">
          <div className="card-body items-center gap-2 py-10 text-center">
            <FileIcon className="size-8 text-muted-foreground" aria-hidden="true" />
            <h2 className="card-title text-base">{t("fileSizeChecker.emptyTitle")}</h2>
            <p className="text-sm text-muted-foreground">{t("fileSizeChecker.emptyDescription")}</p>
          </div>
        </section>
      ) : <>
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-live="polite" aria-label={t("fileSizeChecker.count")}>
          <Summary label={t("fileSizeChecker.count")} value={localizeNumber(summary.count, language)} />
          <Summary label={t("fileSizeChecker.total")} value={adaptiveSize(summary.total, unitSystem, language)} />
          <Summary label={t("fileSizeChecker.average")} value={adaptiveSize(summary.average, unitSystem, language)} />
          <Summary label={t("fileSizeChecker.largest")} value={adaptiveSize(summary.largest ?? 0, unitSystem, language)} />
          <Summary label={t("fileSizeChecker.smallest")} value={adaptiveSize(summary.smallest ?? 0, unitSystem, language)} />
        </section>

        <section className="space-y-3" aria-label={t("fileSizeChecker.fileCount").replace("{count}", localizeNumber(files.length, language))}>
          {orderedFiles.map(({ id, file }) => {
            const breakdown = sizeBreakdown(file.size, unitSystem)
            const extension = extensionOf(file.name)
            return <article key={id} className="card card-border bg-background">
              <div className="card-body gap-4 p-4 sm:p-5">
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><FileIcon aria-hidden="true" className="size-4" /></span>
                    <div className="min-w-0">
                      <h2 className="break-all font-medium">{file.name}</h2>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span>{t("fileSizeChecker.extension")}: {extension === "—" ? extension : `.${extension}`}</span>
                        <span>{t("fileSizeChecker.type")}: {file.type || t("fileSizeChecker.unknownType")}</span>
                        <span>{t("fileSizeChecker.exactBytes")}: {new Intl.NumberFormat(NUMBER_LOCALE[language], { maximumFractionDigits: 0 }).format(file.size)} B</span>
                      </div>
                    </div>
                  </div>
                  <Button type="button" variant="ghost" size="icon-sm" onClick={() => removeFile(id)} aria-label={t("fileSizeChecker.remove").replace("{name}", file.name)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("fileSizeChecker.breakdown")}</h3>
                  <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                    {breakdown.map(({ unit, value }) => <div key={unit} className="min-w-0 rounded-lg bg-surface p-2.5">
                      <dt className="text-xs text-muted-foreground">{t(`fileSizeChecker.unit.${unit}` as TranslationKey)}</dt>
                      <dd className="mt-1 break-all text-sm font-semibold">{numberText(value, language, unit === "B" ? 0 : 2)} <span className="font-normal text-muted-foreground">{unit}</span></dd>
                    </div>)}
                  </dl>
                </div>
              </div>
            </article>
          })}
        </section>

        <div className="flex justify-end">
          <Button type="button" variant="outline" onClick={() => setFiles([])}><Trash2 aria-hidden="true" />{t("fileSizeChecker.clear")}</Button>
        </div>
      </>}
    </main>
  )
}

function Summary({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-border bg-background p-4 shadow-sm">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="mt-2 break-all text-lg font-semibold tabular-nums">{value}</p>
  </div>
}

"use client"

import { useId, useRef, useState, type DragEvent } from "react"
import { AlertTriangle, CheckCircle2, FileSearch, FileType2, LoaderCircle, Trash2, Upload } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber, type TranslationKey } from "@/data/translations"
import { detectFileType, detectOfficeDocument, type FileDetection } from "@/lib/file-type-detector"
import { cn } from "@/lib/utils"

type Result = FileDetection & { error?: boolean; empty?: boolean }

function fileSize(bytes: number, language: "en" | "bn"): string {
  const number = (value: number) => localizeNumber(value, language)
  if (bytes < 1024) return `${number(bytes)} B`
  if (bytes < 1024 * 1024) return `${number(Number((bytes / 1024).toFixed(1)))} KB`
  return `${number(Number((bytes / (1024 * 1024)).toFixed(1)))} MB`
}

export function FileTypeDetectorTool() {
  const { t, language } = useTranslations()
  const input = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)

  async function selectFile(next: File | undefined) {
    if (!next) return
    setFile(next)
    setResult(null)
    if (next.size === 0) {
      setResult({ format: null, extension: next.name.split(".").pop()?.toLowerCase() ?? "", extensionMatches: null, mimeMatches: null, isText: false, empty: true })
      return
    }
    setLoading(true)
    try {
      const bytes = new Uint8Array(await next.slice(0, 8192).arrayBuffer())
      let detection = detectFileType(bytes, next.name, next.type)
      if (detection.format?.format === "ZIP archive") {
        const officeFormat = await detectOfficeDocument(next)
        if (officeFormat) {
          const mime = next.type.trim().toLowerCase().split(";")[0]
          const genericMime = !mime || mime === "application/octet-stream" || mime === "binary/octet-stream"
          detection = {
            ...detection,
            format: officeFormat,
            extensionMatches: officeFormat.extensions.includes(detection.extension),
            mimeMatches: genericMime ? null : mime === officeFormat.mime,
          }
        }
      }
      setResult(detection)
    } catch {
      setResult({ format: null, extension: "", extensionMatches: null, mimeMatches: null, isText: false, error: true })
    } finally {
      setLoading(false)
      if (input.current) input.current.value = ""
    }
  }

  function clearFile() {
    setFile(null)
    setResult(null)
    if (input.current) input.current.value = ""
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    void selectFile(event.dataTransfer.files[0])
  }

  const mismatch = result?.format && (result.extensionMatches === false || result.mimeMatches === false)
  const statusKey = result?.error ? "fileTypeDetector.status.readError"
    : result?.empty ? "fileTypeDetector.status.empty"
    : mismatch ? "fileTypeDetector.status.mismatch"
    : result?.format ? "fileTypeDetector.status.identified"
    : "fileTypeDetector.status.unknown"

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><FileSearch aria-hidden="true" /></span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{t("fileTypeDetector.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("fileTypeDetector.subtitle")}</p>
          </div>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>{t("fileTypeDetector.choose")}</CardTitle>
          <CardDescription>{t("fileTypeDetector.local")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <input id={inputId} ref={input} type="file" className="sr-only" onChange={(event) => void selectFile(event.currentTarget.files?.[0])} aria-label={t("fileTypeDetector.choose")} />
          <div
            onDragEnter={(event) => { event.preventDefault(); setDragging(true) }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }}
            onDrop={handleDrop}
            className={cn("flex min-h-44 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-background p-6 text-center transition-colors", dragging && "border-primary bg-primary/5")}
          >
            <Upload aria-hidden="true" className="size-7 text-muted-foreground" />
            <p className="text-sm font-medium">{t("fileTypeDetector.drop")}</p>
            <Button type="button" variant="outline" onClick={() => input.current?.click()}>
              {file ? t("fileTypeDetector.replace") : t("fileTypeDetector.choose")}
            </Button>
          </div>

          {file && <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="break-all font-medium">{file.name}</p>
              <p className="text-sm text-muted-foreground">{fileSize(file.size, language)} · {file.type || "—"}</p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={clearFile} aria-label={t("fileTypeDetector.remove")}><Trash2 aria-hidden="true" />{t("fileTypeDetector.remove")}</Button>
          </div>}

          {loading && <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" aria-hidden="true" />{t("fileTypeDetector.loading")}</div>}
          {result && !loading && <section aria-live="polite" className="space-y-4 rounded-xl border border-border p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">{t("fileTypeDetector.status")}</h2>
              <Badge className={cn("gap-1", mismatch || !result.format ? "border-destructive/30 bg-destructive/10 text-destructive" : "border-success/30 bg-success/10 text-success-foreground")}>
                {mismatch || !result.format ? <AlertTriangle aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
                {t(statusKey)}
              </Badge>
            </div>
            {result.error ? <p role="alert" className="text-sm text-destructive">{t("fileTypeDetector.error")}</p> : result.empty ? <p className="text-sm text-muted-foreground">{t("fileTypeDetector.empty")}</p> : <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Detail label={t("fileTypeDetector.format")} value={result.format?.format ?? (result.isText ? t("fileTypeDetector.category.text") : t("fileTypeDetector.category.binary"))} />
                <Detail label={t("fileTypeDetector.category")} value={t(`fileTypeDetector.category.${result.format?.category ?? (result.isText ? "text" : "binary")}` as TranslationKey)} />
                <Detail label={t("fileTypeDetector.extension")} value={result.extension ? `.${result.extension}` : "—"} />
                <Detail label={t("fileTypeDetector.browserMime")} value={file?.type || "—"} />
                <Detail label={t("fileTypeDetector.detectedMime")} value={result.format?.mime ?? "—"} />
                <Detail label={t("fileTypeDetector.signature")} value={result.format?.signature ?? "—"} />
                {result.format && <Detail label={t("fileTypeDetector.usage")} value={t(`fileTypeDetector.usage.${result.format.category}` as TranslationKey)} />}
              </div>
              <div className={cn("rounded-lg p-3 text-sm", mismatch ? "bg-warning/10 text-warning-foreground" : result.format ? "bg-success/10 text-success-foreground" : "bg-muted text-muted-foreground")}>
                {result.format ? <ul className="list-disc space-y-1 pl-5">
                  {result.extensionMatches === false && <li>{t("fileTypeDetector.extensionMismatch")}</li>}
                  {result.mimeMatches === false && <li>{t("fileTypeDetector.mimeMismatch")}</li>}
                  {!mismatch && <li>{t("fileTypeDetector.match")}</li>}
                </ul> : <p>{result.isText ? t("fileTypeDetector.text") : t("fileTypeDetector.binary")}</p>}
              </div>
            </>}
            <p className="flex items-start gap-2 border-t border-border pt-3 text-xs text-muted-foreground"><FileType2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{t("fileTypeDetector.safety")}</p>
          </section>}
        </CardContent>
      </Card>
    </main>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0 rounded-lg bg-muted/40 p-3">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="mt-1 break-all text-sm font-medium">{value}</p>
  </div>
}

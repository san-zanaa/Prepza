"use client"

import { useEffect, useId, useRef, useState, type DragEvent } from "react"
import Link from "next/link"
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Download,
  FileText,
  GripVertical,
  Plus,
  Trash2,
  Upload,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  PdfPreviewTabs,
  type PdfPreviewDocument,
} from "@/components/shared/PdfPreviewTabs"
import { PdfWorkspace } from "@/components/shared/PdfWorkspace"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getTool } from "@/data/tools"
import { mergePdfFiles } from "@/lib/merge-pdf"

type Item = { id: number; file: File }
const tool = getTool("merge-pdf")

export function MergePdfTool() {
  const { t, language } = useTranslations()
  const [files, setFiles] = useState<Item[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [moving, setMoving] = useState<number | null>(null)
  const [busy, setBusy] = useState(0)
  const [download, setDownload] = useState<string | null>(null)
  const [error, setError] = useState<{
    key: "invalid" | "readError" | "saveError"
    file?: string
  } | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const nextId = useRef(0)
  const id = useId()
  useEffect(
    () => () => {
      if (download) URL.revokeObjectURL(download)
    },
    [download]
  )

  function add(incoming: FileList | File[]) {
    const list = Array.from(incoming)
    const valid = list.filter(
      (file) =>
        file.name.toLowerCase().endsWith(".pdf") &&
        (file.type === "application/pdf" || file.type === "")
    )
    setError(valid.length === list.length ? null : { key: "invalid" })
    if (valid.length) {
      const added = valid.map((file) => ({ id: nextId.current++, file }))
      setFiles((previous) => [...previous, ...added])
      setActiveId(`f${added[0].id}`)
      setDownload(null)
    }
    if (input.current) input.current.value = ""
  }

  function reorder(from: number, to: number) {
    if (
      from === to ||
      from < 0 ||
      to < 0 ||
      from >= files.length ||
      to >= files.length
    )
      return
    setFiles((previous) => {
      const next = [...previous]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    })
    setDownload(null)
    setError(null)
  }

  function dropFiles(event: DragEvent) {
    event.preventDefault()
    setDragging(false)
    if (!busy && event.dataTransfer.files.length) add(event.dataTransfer.files)
  }

  async function merge() {
    if (files.length < 2 || busy) return
    setError(null)
    setDownload(null)
    setBusy(1)
    try {
      const bytes = await mergePdfFiles(
        files.map((item) => item.file),
        setBusy
      )
      const blob = new Blob([new Uint8Array(bytes)], {
        type: "application/pdf",
      })
      setDownload(URL.createObjectURL(blob))
      setActiveId("output")
    } catch (cause) {
      const index =
        cause instanceof Error && /^\d+$/.test(cause.message)
          ? Number(cause.message)
          : -1
      setError(
        index >= 0 && files[index]
          ? { key: "readError", file: files[index].file.name }
          : { key: "saveError" }
      )
    } finally {
      setBusy(0)
    }
  }

  function clear() {
    setFiles([])
    setDownload(null)
    setError(null)
    setActiveId(null)
    if (input.current) input.current.value = ""
  }

  const text = (value: number) => localizeNumber(value, language)
  const size = (bytes: number) =>
    bytes < 1024
      ? `${text(bytes)} B`
      : bytes < 1048576
        ? `${text(Number((bytes / 1024).toFixed(1)))} KB`
        : `${text(Number((bytes / 1048576).toFixed(1)))} MB`

  // Every document the workspace can show: uploaded files, then the result.
  const documents: PdfPreviewDocument[] = [
    ...files.map((item) => ({
      id: `f${item.id}`,
      label: item.file.name,
      source: item.file,
    })),
    ...(download
      ? [
          {
            id: "output",
            label: "merged-document.pdf",
            source: download,
          },
        ]
      : []),
  ]

  const dragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!busy) setDragging(true)
  }
  const dragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDragging(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <input
        ref={input}
        id={id}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        disabled={Boolean(busy)}
        className="sr-only"
        onChange={(event) => {
          if (event.currentTarget.files) add(event.currentTarget.files)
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
            <FileText aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-semibold">{tool.name[language]}</h1>
            <p className="text-sm text-muted-foreground">
              {tool.description[language]}
            </p>
          </div>
        </div>
      </header>

      {files.length === 0 ? (
        <section className="space-y-4 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6">
          <div
            onDragOver={dragOver}
            onDragLeave={dragLeave}
            onDrop={dropFiles}
            className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors ${dragging ? "border-primary bg-accent" : "border-border bg-muted/30"}`}
          >
            <Upload className="size-8 text-brand" aria-hidden />
            <label htmlFor={id} className="cursor-pointer text-sm font-medium">
              {t("mergePdf.upload")}
            </label>
            <Button
              type="button"
              variant="outline"
              disabled={Boolean(busy)}
              onClick={() => input.current?.click()}
            >
              <Plus aria-hidden />
              {t("mergePdf.addMore")}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t("mergePdf.privacy")}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            {t("mergePdf.minimum")}
          </p>
          <div aria-live="polite" className="min-h-5 text-sm">
            {error && (
              <p role="alert" className="text-destructive">
                {t(`mergePdf.${error.key}`).replace(
                  "{file}",
                  () => error.file ?? ""
                )}
              </p>
            )}
          </div>
        </section>
      ) : (
        <PdfWorkspace
          dragging={dragging}
          onDragOver={dragOver}
          onDragLeave={dragLeave}
          onDrop={dropFiles}
          preview={
            <PdfPreviewTabs
              documents={documents}
              activeId={activeId ?? undefined}
              onSelect={setActiveId}
              height={560}
            />
          }
          panel={
            <>
              <div className="space-y-2">
                <h2 className="text-sm font-medium">{t("mergePdf.files")}</h2>
                <ol className="space-y-2">
                  {files.map(({ id: itemId, file }, index) => (
                    <li
                      key={itemId}
                      draggable={!busy}
                      onDragStart={(event) => {
                        setMoving(index)
                        event.dataTransfer.effectAllowed = "move"
                        event.dataTransfer.setData("text/plain", String(index))
                      }}
                      onDragOver={(event) => {
                        event.preventDefault()
                        event.dataTransfer.dropEffect = "move"
                      }}
                      onDrop={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        reorder(
                          moving ??
                            Number(event.dataTransfer.getData("text/plain")),
                          index
                        )
                        setMoving(null)
                      }}
                      onDragEnd={() => setMoving(null)}
                      className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background p-2.5"
                    >
                      <GripVertical
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                      <FileText
                        className="size-4 shrink-0 text-brand"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className="block truncate text-sm font-medium"
                          title={file.name}
                        >
                          {file.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {size(file.size)}
                        </span>
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={Boolean(busy)}
                        aria-label={t("mergePdf.moveUp").replace(
                          "{file}",
                          () => file.name
                        )}
                        onClick={() => reorder(index, index - 1)}
                      >
                        <ArrowUp aria-hidden />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={Boolean(busy) || index === files.length - 1}
                        aria-label={t("mergePdf.moveDown").replace(
                          "{file}",
                          () => file.name
                        )}
                        onClick={() => reorder(index, index + 1)}
                      >
                        <ArrowDown aria-hidden />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={Boolean(busy)}
                        aria-label={t("mergePdf.remove").replace(
                          "{file}",
                          () => file.name
                        )}
                        onClick={() => {
                          setFiles((previous) =>
                            previous.filter((item) => item.id !== itemId)
                          )
                          setDownload(null)
                          setError(null)
                        }}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    </li>
                  ))}
                </ol>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={Boolean(busy)}
                    onClick={() => input.current?.click()}
                  >
                    <Plus aria-hidden />
                    {t("mergePdf.addMore")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={Boolean(busy)}
                    onClick={clear}
                  >
                    {t("mergePdf.clear")}
                  </Button>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                {t("mergePdf.minimum")}
              </p>

              <div className="space-y-2">
                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  disabled={files.length < 2 || Boolean(busy)}
                  onClick={merge}
                >
                  {busy
                    ? t("mergePdf.merging")
                        .replace("{current}", text(busy))
                        .replace("{total}", text(files.length))
                    : t("mergePdf.merge")}
                </Button>
                {download && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    render={
                      <a href={download} download="merged-document.pdf" />
                    }
                  >
                    <Download aria-hidden />
                    {t("mergePdf.download")}
                  </Button>
                )}
                {download && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={clear}
                  >
                    {t("mergePdf.new")}
                  </Button>
                )}
              </div>

              <div aria-live="polite" className="min-h-5 text-sm">
                {error ? (
                  <p role="alert" className="text-destructive">
                    {t(`mergePdf.${error.key}`).replace(
                      "{file}",
                      () => error.file ?? ""
                    )}
                  </p>
                ) : download ? (
                  <p className="text-positive">{t("mergePdf.success")}</p>
                ) : busy ? (
                  <p>
                    {t("mergePdf.merging")
                      .replace("{current}", text(busy))
                      .replace("{total}", text(files.length))}
                  </p>
                ) : null}
              </div>
            </>
          }
        />
      )}
    </div>
  )
}

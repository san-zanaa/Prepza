"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Handshake,
  LogOut,
  PenLine,
  Plus,
  Printer,
  Send,
  type LucideIcon,
} from "lucide-react"

import {
  DocumentPreview,
  type DocumentPreviewHandle,
  type PreviewDocument,
  type PreviewStatus,
} from "@/components/tools/cv-builder/DocumentPreview"
import { LetterEditor } from "@/components/tools/letters/LetterEditor"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { TranslationKey } from "@/data/translations"
import { documentFilename } from "@/lib/cv-builder"
import { letterDocument } from "@/lib/letter-document"
import {
  blankLetter,
  generateDraft,
  hasLetterContent,
  letterSuffixes,
  type Letter,
  type LetterKind,
} from "@/lib/letters"
import { readLetterDraft, writeLetterDraft } from "@/lib/letter-storage"
import { sampleLetter } from "@/lib/letter-sample"
import { readLanguage } from "@/lib/storage"
import { cn } from "@/lib/utils"

const titleKeys: Record<LetterKind, TranslationKey> = {
  cover: "letter.title.cover",
  "job-application": "letter.title.jobApplication",
  resignation: "letter.title.resignation",
  reference: "letter.title.reference",
}

const introKeys: Record<LetterKind, TranslationKey> = {
  cover: "letter.intro.cover",
  "job-application": "letter.intro.jobApplication",
  resignation: "letter.intro.resignation",
  reference: "letter.intro.reference",
}

const icons: Record<LetterKind, LucideIcon> = {
  cover: PenLine,
  "job-application": Send,
  resignation: LogOut,
  reference: Handshake,
}

type Notice = { key: TranslationKey; error?: boolean }

export function LetterTool({ kind }: { kind: LetterKind }) {
  const { language, t } = useTranslations()
  const preview = useRef<DocumentPreviewHandle>(null)
  const [letter, setLetter] = useState<Letter | null>(null)
  const [draftError, setDraftError] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [mode, setMode] = useState<"editor" | "preview">("editor")
  const [previewStatus, setPreviewStatus] = useState<PreviewStatus>("empty")
  const Icon = icons[kind]

  useEffect(() => {
    let active = true
    queueMicrotask(() => {
      if (!active) return
      setLetter(readLetterDraft(kind) ?? blankLetter(kind, readLanguage()))
      setNotice(null)
      setDraftError(false)
    })
    return () => {
      active = false
    }
  }, [kind])

  useEffect(() => {
    if (!letter) return
    try {
      writeLetterDraft(letter)
      setDraftError(false)
    } catch {
      setDraftError(true)
    }
  }, [letter])

  function update(changes: Partial<Letter>) {
    setLetter((current) => (current ? { ...current, ...changes } : current))
    setNotice(null)
  }

  function confirmReset() {
    return (
      !letter ||
      !hasLetterContent(letter) ||
      window.confirm(t("letter.replaceConfirm"))
    )
  }

  function reset(next: Letter) {
    setLetter(next)
    setNotice(null)
    setMode("editor")
  }

  function regenerate() {
    if (!letter) return
    if (!window.confirm(t("letter.generateConfirm"))) return
    setLetter({ ...letter, ...generateDraft(letter) })
    setNotice({ key: "letter.generated" })
  }

  const previewDoc = useMemo<PreviewDocument | null>(
    () =>
      letter
        ? {
            blocks: letterDocument(letter),
            paperClass: `cv-paper-letter-${letter.template} cv-letter`,
            language: letter.language,
            pageNumbers: false,
            filename: documentFilename(
              letter.title.trim(),
              letterSuffixes[letter.kind]
            ),
          }
        : null,
    [letter]
  )

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <header className="flex flex-col gap-3">
        <Link
          href="/cv-builder"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("suite.back")}
        </Link>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight">
              {t(titleKeys[kind])}
            </h1>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t(introKeys[kind])}
        </p>
        {kind === "reference" && (
          <p className="rounded-xl border border-border bg-accent px-4 py-3 text-sm leading-relaxed">
            {t("letter.disclaimer")}
          </p>
        )}
      </header>

      {!letter || !previewDoc ? (
        <p
          role="status"
          className="rounded-xl border border-border bg-surface p-5 text-sm"
        >
          {t("common.loading")}
        </p>
      ) : (
        <>
          <div className="z-10 flex flex-col gap-2 border-b border-border bg-background py-2 max-xl:sticky max-xl:top-16">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                className="min-h-10"
                variant="outline"
                onClick={() => {
                  if (confirmReset())
                    reset(blankLetter(kind, letter.language))
                }}
              >
                <Plus aria-hidden />
                {t("cv.new")}
              </Button>
              <Button
                type="button"
                className="min-h-10"
                variant="secondary"
                onClick={() => {
                  if (confirmReset()) reset(sampleLetter(kind, language))
                }}
              >
                {t("letter.sample")}
              </Button>
              <Button
                type="button"
                className="min-h-10"
                disabled={previewStatus !== "ready"}
                onClick={() => {
                  try {
                    preview.current?.print()
                  } catch {
                    setNotice({ key: "cv.error.print", error: true })
                  }
                }}
              >
                <Printer aria-hidden />
                {t("cv.export")}
              </Button>
              <div className="flex gap-1 rounded-lg bg-muted p-1 xl:hidden">
                {(["editor", "preview"] as const).map((option) => (
                  <Button
                    key={option}
                    type="button"
                    variant={mode === option ? "outline" : "ghost"}
                    className="min-h-8"
                    aria-pressed={mode === option}
                    onClick={() => setMode(option)}
                  >
                    {t(option === "editor" ? "cv.editor" : "cv.mobilePreview")}
                  </Button>
                ))}
              </div>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t("cv.printHint")}
            </p>
            {notice && (
              <p
                role={notice.error ? "alert" : "status"}
                className={cn(
                  "text-sm",
                  notice.error ? "text-destructive" : "text-positive"
                )}
              >
                {t(notice.key)}
              </p>
            )}
            {draftError && (
              <p role="alert" className="text-xs text-destructive">
                {t("cv.draftError")}
              </p>
            )}
          </div>

          <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
            <div
              className={cn(
                "min-w-0 flex-col gap-3 xl:max-h-[calc(100svh-10rem)] xl:overflow-y-auto xl:px-0.5",
                mode === "editor" ? "flex" : "hidden xl:flex"
              )}
            >
              <LetterEditor
                letter={letter}
                update={update}
                regenerate={regenerate}
              />
            </div>
            <div
              className={cn(
                "min-w-0 xl:sticky xl:top-20",
                mode === "editor" && "hidden xl:block"
              )}
            >
              <DocumentPreview
                doc={previewDoc}
                handle={preview}
                onStatus={setPreviewStatus}
                emptyText={t("letter.emptyPreview")}
              />
              {previewStatus === "loading" && (
                <span className="sr-only" role="status">
                  {t("cv.preparing")}
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

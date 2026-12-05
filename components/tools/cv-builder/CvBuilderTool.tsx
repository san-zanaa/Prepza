"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft, FileUser, Plus, Printer, Save } from "lucide-react"

import { CvEditor } from "@/components/tools/cv-builder/CvEditor"
import { CvLibrary } from "@/components/tools/cv-builder/CvLibrary"
import {
  CvPreview,
  type CvPreviewHandle,
  type PreviewStatus,
} from "@/components/tools/cv-builder/CvPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { TranslationKey } from "@/data/translations"
import { getTool } from "@/data/tools"
import {
  blankCv,
  cvSuggestions,
  hasCvErrors,
  MAX_CV_BYTES,
  type Cv,
  type CvSummary,
} from "@/lib/cv-builder"
import { fresherCv } from "@/lib/cv-sample"
import {
  CvApiError,
  deleteSavedCv,
  listSavedCvs,
  openSavedCv,
  readCvDraft,
  saveCv,
  writeCvDraft,
  type CvDraft,
} from "@/lib/cv-storage"
import { readLanguage } from "@/lib/storage"
import { cn } from "@/lib/utils"

const tool = getTool("cv-builder")
type Notice = { key: TranslationKey; error?: boolean }

function apiError(error: unknown, fallback: TranslationKey): TranslationKey {
  if (error instanceof CvApiError) {
    if (error.status === 401) return "cv.error.session"
    if (error.status === 404 && fallback !== "cv.error.api")
      return "cv.error.missing"
    if (error.status === 409) return "cv.error.conflict"
    if (error.status === 413) return "cv.error.large"
  }
  return fallback
}

export function CvBuilderTool({ userId }: { userId: string }) {
  const { language, t } = useTranslations()
  const preview = useRef<CvPreviewHandle>(null)
  const editorVersion = useRef(0)
  const recoveryFailed = useRef(false)
  const [updateVersion, setUpdateVersion] = useState(0)
  const [draft, setDraft] = useState<CvDraft | null>(null)
  const [draftError, setDraftError] = useState(false)
  const [list, setList] = useState<CvSummary[]>([])
  const [listError, setListError] = useState<TranslationKey | null>(null)
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(0)
  const [busy, setBusy] = useState<"save" | "manage" | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [mode, setMode] = useState<"editor" | "preview">("editor")
  const [previewStatus, setPreviewStatus] = useState<PreviewStatus>("empty")
  const cv = draft?.cv

  useEffect(() => {
    let active = true
    queueMicrotask(() => {
      if (!active) return
      try {
        setDraft(
          readCvDraft(userId) ?? {
            cv: blankCv(readLanguage()),
            source: null,
            dirty: false,
          }
        )
      } catch {
        recoveryFailed.current = true
        setDraft({ cv: blankCv(readLanguage()), source: null, dirty: false })
        setDraftError(true)
      }
    })
    return () => {
      active = false
    }
  }, [userId])

  useEffect(() => {
    if (!draft) return
    if (recoveryFailed.current && !draft.dirty && !draft.source) return
    recoveryFailed.current = false
    let active = true
    // Write from the committed editor state so a route change or refresh can recover active edits.
    let failed = false
    try {
      writeCvDraft(userId, draft)
    } catch {
      failed = true
    }
    queueMicrotask(() => {
      if (active) setDraftError(failed)
    })
    return () => {
      active = false
    }
  }, [draft, userId])

  useEffect(() => {
    if (!draft?.dirty || !draftError) return
    const beforeLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener("beforeunload", beforeLeave)
    return () => window.removeEventListener("beforeunload", beforeLeave)
  }, [draft?.dirty, draftError])

  useEffect(() => {
    const controller = new AbortController()
    listSavedCvs(controller.signal)
      .then((items) => {
        setList(items)
        setListError(null)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setListError(apiError(error, "cv.error.api"))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [refresh])

  function reloadList() {
    setLoading(true)
    setRefresh((value) => value + 1)
  }

  function update(changes: Partial<Cv>) {
    if (updateVersion !== editorVersion.current) return
    setDraft(
      (current) =>
        current && {
          ...current,
          dirty: true,
          cv: { ...current.cv, ...changes },
        }
    )
    if (notice?.key !== "cv.error.conflict") setNotice(null)
  }

  function replace(next: CvDraft) {
    editorVersion.current += 1
    setUpdateVersion(editorVersion.current)
    setDraft(next)
    setNotice(null)
    setMode("editor")
  }

  function confirmReplacement() {
    return !draft?.dirty || window.confirm(t("cv.replaceConfirm"))
  }

  function open(entry: CvSummary) {
    if (!confirmReplacement()) return
    void run("manage", async () => {
      const saved = await openSavedCv(entry.id)
      replace({
        cv: saved.cv,
        source: { id: saved.id, revision: saved.revision },
        dirty: false,
      })
    })
  }

  function duplicate(entry: CvSummary) {
    void run("manage", async () => {
      const saved = await openSavedCv(entry.id)
      const title = t("cv.copyTitle")
        .replace("{title}", saved.cv.title)
        .slice(0, 100)
      await saveCv({ ...saved.cv, title }, null)
      setNotice({ key: "cv.duplicated" })
      reloadList()
    })
  }

  function remove(entry: CvSummary) {
    if (!window.confirm(t("cv.deleteConfirm").replace("{title}", entry.title)))
      return
    void run("manage", async () => {
      await deleteSavedCv(entry)
      setDraft((current) =>
        current?.source?.id === entry.id
          ? { ...current, source: null, dirty: true }
          : current
      )
      setNotice({ key: "cv.deleted" })
      reloadList()
    })
  }

  async function run(
    action: NonNullable<typeof busy>,
    operation: () => Promise<void>
  ) {
    if (busy) return
    setBusy(action)
    setNotice(null)
    try {
      await operation()
    } catch (error) {
      const key = apiError(
        error,
        action === "save" ? "cv.error.save" : "cv.error.api"
      )
      setNotice({ key, error: true })
      if (key === "cv.error.conflict" || key === "cv.error.missing")
        reloadList()
    } finally {
      setBusy(null)
    }
  }

  async function save(asNew = false) {
    if (!draft) return
    const data = draft.cv
    if (hasCvErrors(data)) {
      setMode("editor")
      setNotice({ key: "cv.error.format", error: true })
      return
    }
    const title = (
      data.title.trim() ||
      data.personal.fullName?.trim() ||
      t("cv.untitled")
    ).slice(0, 100)
    const source = asNew ? null : draft.source
    const payload = { ...data, title }
    if (
      new TextEncoder().encode(
        JSON.stringify({ cv: payload, revision: source?.revision })
      ).length > MAX_CV_BYTES
    ) {
      setNotice({ key: "cv.error.large", error: true })
      return
    }
    await run("save", async () => {
      const saved = await saveCv(payload, source)
      setDraft({
        cv: saved.cv,
        dirty: false,
        source: { id: saved.id, revision: saved.revision },
      })
      setNotice({ key: "cv.saved" })
      reloadList()
    })
  }

  const suggestions = cv
    ? Object.entries(cvSuggestions(cv))
        .filter(([, complete]) => !complete)
        .map(([key]) => key as keyof ReturnType<typeof cvSuggestions>)
    : []

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <header className="flex flex-col gap-3">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("common.backToDashboard")}
        </Link>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
            <FileUser className="size-5" aria-hidden />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight">
            {tool.name[language]}
          </h1>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {tool.description[language]}
        </p>
      </header>

      {!cv ? (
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
                disabled={Boolean(busy)}
                onClick={() => {
                  if (confirmReplacement())
                    replace({
                      cv: blankCv(language),
                      source: null,
                      dirty: false,
                    })
                }}
              >
                <Plus aria-hidden />
                {t("cv.new")}
              </Button>
              <Button
                type="button"
                className="min-h-10"
                variant="secondary"
                disabled={Boolean(busy)}
                onClick={() => {
                  if (confirmReplacement())
                    replace({
                      cv: fresherCv(language),
                      source: null,
                      dirty: true,
                    })
                }}
              >
                {t("cv.sample")}
              </Button>
              <Button
                type="button"
                className="min-h-10"
                variant="outline"
                disabled={Boolean(busy)}
                onClick={() => void save()}
              >
                <Save aria-hidden />
                {t(busy === "save" ? "cv.saveBusy" : "cv.save")}
              </Button>
              {draft.source && (
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-10"
                  disabled={Boolean(busy)}
                  onClick={() => void save(true)}
                >
                  {t("cv.saveCopy")}
                </Button>
              )}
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
                "flex min-w-0 flex-col gap-3 xl:max-h-[calc(100svh-10rem)] xl:overflow-y-auto xl:px-0.5",
                mode === "editor" ? "flex" : "hidden xl:flex"
              )}
            >
              <CvLibrary
                items={list}
                loading={loading}
                unavailable={listError}
                busy={Boolean(busy)}
                currentId={draft.source?.id}
                refresh={reloadList}
                open={open}
                duplicate={duplicate}
                remove={remove}
              />
              <p className="px-1 text-xs text-muted-foreground">
                {t("cv.draftLocal")}
              </p>
              {cv.sample && (
                <div className="rounded-xl border border-border bg-accent p-3 text-sm">
                  <p className="font-semibold">{t("cv.sampleFlag")}</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    {t("cv.sampleNote")}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-2 min-h-9"
                    disabled={Boolean(busy)}
                    onClick={() => {
                      if (window.confirm(t("cv.sampleConfirm")))
                        update({ sample: false })
                    }}
                  >
                    {t("cv.sampleUse")}
                  </Button>
                </div>
              )}
              <CvEditor
                key={updateVersion}
                cv={cv}
                update={update}
                disabled={Boolean(busy)}
              />
              <details className="rounded-xl border border-border bg-surface">
                <summary className="cursor-pointer rounded-xl px-4 py-3 text-sm font-medium">
                  {t("cv.suggestions")}
                </summary>
                <div className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
                  {suggestions.length ? (
                    <ul className="list-disc space-y-1.5 pl-4">
                      {suggestions.map((suggestion) => (
                        <li key={suggestion}>
                          {t(`cv.suggestion.${suggestion}`)}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    t("cv.suggestionsDone")
                  )}
                </div>
              </details>
            </div>
            <div
              className={cn(
                "min-w-0 xl:sticky xl:top-20",
                mode === "editor" && "hidden xl:block"
              )}
            >
              <CvPreview cv={cv} handle={preview} onStatus={setPreviewStatus} />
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

"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, FileUser, Plus, Printer, Save } from "lucide-react"

import { cvApiErrorKey } from "@/components/tools/cv-suite/api-error"
import { CvEditor } from "@/components/tools/cv-builder/CvEditor"
import { CvLibrary } from "@/components/tools/cv-builder/CvLibrary"
import {
  DocumentPreview,
  type DocumentPreviewHandle,
  type PreviewDocument,
  type PreviewStatus,
} from "@/components/tools/cv-builder/DocumentPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { translations, type TranslationKey } from "@/data/translations"
import { getTool } from "@/data/tools"
import {
  blankCv,
  cvSuggestions,
  documentFilename,
  docSuffixes,
  hasCvErrors,
  MAX_CV_BYTES,
  type Cv,
  type CvSummary,
  type DocKind,
} from "@/lib/cv-builder"
import { cvDocument } from "@/lib/cv-document"
import { sampleCvFor } from "@/lib/cv-sample"
import {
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
type ListResult = {
  userId: string
  refresh: number
  items: CvSummary[]
  error: TranslationKey | null
}

const isObjectId = (value: string | null): value is string =>
  typeof value === "string" && /^[a-f\d]{24}$/i.test(value)

export function CvBuilderTool({
  userId,
  docKind,
}: {
  userId: string | null
  docKind: DocKind
}) {
  const { language, t } = useTranslations()
  const router = useRouter()
  const preview = useRef<DocumentPreviewHandle>(null)
  const editorVersion = useRef(0)
  const recoveryFailed = useRef(false)
  const requestedOpen = useRef(false)
  const autoExport = useRef(false)
  const [updateVersion, setUpdateVersion] = useState(0)
  const [draft, setDraft] = useState<CvDraft | null>(null)
  const [draftError, setDraftError] = useState(false)
  const [listResult, setListResult] = useState<ListResult | null>(null)
  const [refresh, setRefresh] = useState(0)
  const [busy, setBusy] = useState<"save" | "manage" | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [mode, setMode] = useState<"editor" | "preview">("editor")
  const [previewStatus, setPreviewStatus] = useState<PreviewStatus>("empty")
  const cv = draft?.cv
  // The saved-CV list is derived from the last result that matches the
  // signed-in user and refresh counter, so no effect has to reset state.
  const currentList =
    listResult && listResult.userId === userId && listResult.refresh === refresh
      ? listResult
      : null
  const list = currentList?.items ?? []
  const listError = currentList?.error ?? null
  const loading = userId !== null && currentList === null

  useEffect(() => {
    let active = true
    const params = new URLSearchParams(window.location.search)
    const requested = params.get("doc")
    autoExport.current = params.get("autoExport") === "1"
    queueMicrotask(() => {
      if (!active) return
      let recovered: CvDraft | null = null
      try {
        recovered = readCvDraft(userId ?? "guest")
      } catch {
        recoveryFailed.current = true
        setDraftError(true)
      }
      const blank: CvDraft = {
        cv: blankCv(readLanguage(), docKind),
        source: null,
        dirty: false,
      }
      setDraft(recovered ?? blank)

      // A ?doc=<id> link from "My CVs" opens that saved document. Never
      // discard unsaved local edits without asking first.
      if (!userId || !isObjectId(requested) || requestedOpen.current) return
      if (recovered?.dirty) {
        const message = translations[readLanguage()]["cv.replaceConfirm"]
        if (!window.confirm(message)) return
      }
      requestedOpen.current = true
      openSavedCv(requested)
        .then((saved) => {
          if (!active) return
          setDraft({
            cv: saved.cv,
            source: { id: saved.id, revision: saved.revision },
            dirty: false,
          })
          setNotice(null)
        })
        .catch((error: unknown) => {
          if (active)
            setNotice({ key: cvApiErrorKey(error, "cv.error.api"), error: true })
        })
    })
    return () => {
      active = false
    }
  }, [userId, docKind])

  useEffect(() => {
    if (!draft) return
    if (recoveryFailed.current && !draft.dirty && !draft.source) return
    recoveryFailed.current = false
    let active = true
    // Write from the committed editor state so a route change or refresh can recover active edits.
    let failed = false
    try {
      writeCvDraft(userId ?? "guest", draft)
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
    if (!userId) return
    const controller = new AbortController()
    const key = { userId, refresh }
    listSavedCvs(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setListResult({ ...key, items, error: null })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        // Keep the previously loaded rows for this user so a failed refresh
        // does not wipe the list; the error is surfaced next to it.
        setListResult((previous) => ({
          ...key,
          items: previous?.userId === userId ? previous.items : [],
          error: cvApiErrorKey(error, "cv.error.api"),
        }))
      })
    return () => controller.abort()
  }, [refresh, userId])

  const visibleList = userId ? list : []
  const visibleListError = userId ? listError : null
  const visibleLoading = userId ? loading : false

  function reloadList() {
    if (!userId) return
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

  async function openById(id: string) {
    if (!confirmReplacement()) return
    await run("manage", async () => {
      const saved = await openSavedCv(id)
      replace({
        cv: saved.cv,
        source: { id: saved.id, revision: saved.revision },
        dirty: false,
      })
    })
  }

  function open(entry: CvSummary) {
    void openById(entry.id)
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
      const key = cvApiErrorKey(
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
    if (!userId) {
      setNotice({ key: "cv.signInToSave", error: true })
      return
    }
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

  useEffect(() => {
    if (!autoExport.current || previewStatus !== "ready") return
    autoExport.current = false
    const id = window.setTimeout(() => {
      try {
        preview.current?.print()
      } catch {
        setNotice({ key: "cv.error.print", error: true })
      }
    }, 350)
    return () => window.clearTimeout(id)
  }, [previewStatus])

  // ?doc=<id> lets "My CVs" hand a saved document straight to this editor.

  const previewDoc = useMemo<PreviewDocument | null>(
    () =>
      cv
        ? {
            blocks: cvDocument(cv),
            paperClass: `cv-paper-${cv.template}`,
            language: cv.language,
            pageNumbers: cv.pageNumbers,
            filename: documentFilename(
              cv.title.trim() || cv.personal.fullName?.trim() || "",
              docSuffixes[cv.docKind]
            ),
          }
        : null,
    [cv]
  )

  const suggestions = cv
    ? Object.entries(cvSuggestions(cv))
        .filter(([, complete]) => !complete)
        .map(([key]) => key as keyof ReturnType<typeof cvSuggestions>)
    : []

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
            <FileUser className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight">
              {t(`suite.tools.${docKind}`)}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t(`cv.docKind.${docKind}`)}
            </p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {tool.description[language]}
        </p>
      </header>

      {!cv || !previewDoc ? (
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
                      cv: blankCv(language, docKind),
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
                      cv: sampleCvFor(language, docKind),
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
              {userId ? (
                <CvLibrary
                  items={visibleList}
                  loading={visibleLoading}
                  unavailable={visibleListError}
                  busy={Boolean(busy)}
                  currentId={draft.source?.id}
                  refresh={reloadList}
                  open={open}
                  duplicate={duplicate}
                  remove={remove}
                />
              ) : (
                <div className="rounded-xl border border-border bg-accent p-3 text-sm">
                  <p>{t("cv.librarySignIn")}</p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-2 min-h-9"
                    onClick={() => {
                      router.push("/sign-in")
                    }}
                  >
                    {t("auth.signIn")}
                  </Button>
                </div>
              )}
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
                    {t("cv.sampleUse")}</Button>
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
              <DocumentPreview
                doc={previewDoc}
                handle={preview}
                onStatus={setPreviewStatus}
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

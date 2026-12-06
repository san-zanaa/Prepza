"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Copy,
  FilePlus,
  FolderOpen,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react"

import { cvApiErrorKey } from "@/components/tools/cv-suite/api-error"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { TranslationKey } from "@/data/translations"
import { docKinds, type CvSummary, type DocKind } from "@/lib/cv-builder"
import {
  deleteSavedCv,
  listSavedCvs,
  openSavedCv,
  saveCv,
} from "@/lib/cv-storage"

type Notice = { key: TranslationKey; error?: boolean }
type Busy = { id: string; action: "edit" | "rename" | "duplicate" | "delete" }

export function CvManagerTool({ userId }: { userId: string | null }) {
  const { language, t } = useTranslations()
  const router = useRouter()
  const [items, setItems] = useState<CvSummary[]>([])
  const [loading, setLoading] = useState(() => Boolean(userId))
  const [listError, setListError] = useState<TranslationKey | null>(null)
  const [busy, setBusy] = useState<Busy | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const dates = new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-GB", {
    dateStyle: "medium",
  })

  const refresh = useCallback(() => {
    setLoading(true)
    setRefreshKey((v) => v + 1)
  }, [])

  useEffect(() => {
    if (!userId) return
    const controller = new AbortController()
    listSavedCvs(controller.signal)
      .then((found) => {
        if (controller.signal.aborted) return
        setItems(found)
        setListError(null)
        setLoading(false)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setListError(cvApiErrorKey(error, "cv.error.api"))
        setLoading(false)
      })
    return () => controller.abort()
  }, [refreshKey, userId])

  async function run(entry: CvSummary, action: Busy["action"], task: () => Promise<void>) {
    if (busy) return
    setBusy({ id: entry.id, action })
    setNotice(null)
    try {
      await task()
    } catch (error) {
      setNotice({ key: cvApiErrorKey(error, "cv.error.api"), error: true })
    } finally {
      setBusy(null)
    }
  }

  function edit(entry: CvSummary) {
    void run(entry, "edit", async () => {
      const saved = await openSavedCv(entry.id)
      router.push(`/cv-builder/${saved.cv.docKind}?doc=${saved.id}`)
    })
  }

  function rename(entry: CvSummary) {
    const next = window.prompt(t("mgr.renameLabel"), entry.title)
    if (next === null) return
    const title = next.trim().slice(0, 100)
    if (!title || title === entry.title) return
    void run(entry, "rename", async () => {
      const saved = await openSavedCv(entry.id)
      await saveCv(
        { ...saved.cv, title },
        { id: saved.id, revision: saved.revision }
      )
      setNotice({ key: "mgr.renamed" })
      refresh()
    })
  }

  function duplicate(entry: CvSummary) {
    void run(entry, "duplicate", async () => {
      const saved = await openSavedCv(entry.id)
      const title = t("cv.copyTitle")
        .replace("{title}", saved.cv.title)
        .slice(0, 100)
      await saveCv({ ...saved.cv, title }, null)
      setNotice({ key: "cv.duplicated" })
      refresh()
    })
  }

  function remove(entry: CvSummary) {
    if (!window.confirm(t("cv.deleteConfirm").replace("{title}", entry.title)))
      return
    void run(entry, "delete", async () => {
      await deleteSavedCv(entry)
      setNotice({ key: "cv.deleted" })
      refresh()
    })
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <header className="flex max-w-3xl flex-col gap-2">
        <Link
          href="/cv-builder"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("suite.back")}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("mgr.title")}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t("mgr.intro")}
        </p>
        {notice && (
          <p
            role={notice.error ? "alert" : "status"}
            className={`text-sm ${notice.error ? "text-destructive" : "text-positive"}`}
          >
            {t(notice.key)}
          </p>
        )}
      </header>

      <section aria-labelledby="mgr-new-heading" className="flex flex-col gap-3">
        <h2
          id="mgr-new-heading"
          className="text-sm font-semibold tracking-wide text-muted-foreground uppercase"
        >
          {t("cv.new")}
        </h2>
        <div className="flex flex-wrap gap-2">
          {docKinds.map((kind: DocKind) => (
            <Link
              key={kind}
              href={`/cv-builder/${kind}`}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <FilePlus className="size-4" aria-hidden />
              {t(`cv.docKind.${kind}`)}
            </Link>
          ))}
        </div>
      </section>

      {!userId ? (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-border bg-accent p-5">
          <p className="text-sm leading-relaxed">{t("mgr.signIn")}</p>
          <Button
            type="button"
            variant="outline"
            className="min-h-10"
            onClick={() => {
              window.location.href = "/sign-in"
            }}
          >
            {t("auth.signIn")}
          </Button>
        </div>
      ) : (
        <section aria-labelledby="mgr-list-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="mgr-list-heading"
              className="text-sm font-semibold tracking-wide text-muted-foreground uppercase"
            >
              {t("cv.savedList")}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-9"
              disabled={loading}
              onClick={() => refresh()}
            >
              <RefreshCw aria-hidden />
              {t("cv.refresh")}
            </Button>
          </div>

          {loading && (
            <p role="status" className="rounded-xl border border-border bg-surface p-5 text-sm">
              {t("common.loading")}
            </p>
          )}
          {!loading && listError && (
            <div className="flex flex-col items-start gap-3 rounded-xl border border-border bg-surface p-5">
              <p role="alert" className="text-sm text-destructive">
                {t(listError)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="min-h-10"
                onClick={() => refresh()}
              >
                <RefreshCw aria-hidden />
                {t("cv.refresh")}
              </Button>
            </div>
          )}
          {!loading && !listError && !items.length && (
            <p className="rounded-xl border border-dashed border-border bg-surface p-5 text-sm text-muted-foreground">
              {t("mgr.empty")}
            </p>
          )}
          {!loading && !listError && items.length > 0 && (
            <ul className="flex flex-col gap-3">
              {items.map((entry) => {
                const rowBusy = busy?.id === entry.id
                return (
                  <li
                    key={entry.id}
                    className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold sm:text-base">
                        {entry.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {t("mgr.updated").replace(
                          "{date}",
                          dates.format(new Date(entry.updatedAt))
                        )}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="min-h-9"
                        disabled={Boolean(busy)}
                        onClick={() => edit(entry)}
                      >
                        <FolderOpen aria-hidden />
                        {t("mgr.edit")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="min-h-9"
                        disabled={Boolean(busy)}
                        onClick={() => rename(entry)}
                      >
                        <Pencil aria-hidden />
                        {t("mgr.rename")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="min-h-9"
                        disabled={Boolean(busy)}
                        onClick={() => duplicate(entry)}
                      >
                        <Copy aria-hidden />
                        {t("cv.duplicate")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="min-h-9 text-destructive"
                        disabled={Boolean(busy)}
                        onClick={() => remove(entry)}
                      >
                        <Trash2 aria-hidden />
                        {t("cv.delete")}
                      </Button>
                      {rowBusy && (
                        <span role="status" className="self-center text-xs text-muted-foreground">
                          {t("common.loading")}
                        </span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}

"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Download, FileText, RefreshCw } from "lucide-react"

import { cvApiErrorKey } from "@/components/tools/cv-suite/api-error"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { TranslationKey } from "@/data/translations"
import type { CvSummary } from "@/lib/cv-builder"
import { listSavedCvs, openSavedCv } from "@/lib/cv-storage"

type Notice = { key: TranslationKey; error?: boolean }

export function CvExportTool({ userId }: { userId: string | null }) {
  const { language, t } = useTranslations()
  const router = useRouter()
  const [items, setItems] = useState<CvSummary[]>([])
  const [loading, setLoading] = useState(() => Boolean(userId))
  const [listError, setListError] = useState<TranslationKey | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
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

  async function exportDoc(entry: CvSummary) {
    if (busyId) return
    setBusyId(entry.id)
    setNotice(null)
    try {
      const saved = await openSavedCv(entry.id)
      router.push(`/cv-builder/${saved.cv.docKind}?doc=${saved.id}&autoExport=1`)
    } catch (error) {
      setNotice({ key: cvApiErrorKey(error, "cv.error.api"), error: true })
      setBusyId(null)
    }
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
          {t("export.title")}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t("export.intro")}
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

      {!userId ? (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-border bg-accent p-5">
          <p className="text-sm leading-relaxed">{t("export.signIn")}</p>
          <Button
            type="button"
            variant="outline"
            className="min-h-10"
            onClick={() => {
              router.push("/sign-in")
            }}
          >
            {t("auth.signIn")}
          </Button>
        </div>
      ) : (
        <section aria-labelledby="export-list-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="export-list-heading"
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

          <p className="text-xs leading-relaxed text-muted-foreground">
            {t("export.hint")}
          </p>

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
              <Button type="button" variant="outline" className="min-h-10" onClick={() => refresh()}>
                <RefreshCw aria-hidden />
                {t("cv.refresh")}
              </Button>
            </div>
          )}
          {!loading && !listError && !items.length && (
            <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-border bg-surface p-5">
              <p className="text-sm text-muted-foreground">{t("export.empty")}</p>
              <Link
                href="/cv-builder/cv"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary"
              >
                <FileText className="size-4" aria-hidden />
                {t("export.create")}
              </Link>
            </div>
          )}
          {!loading && !listError && items.length > 0 && (
            <ul className="flex flex-col gap-3">
              {items.map((entry) => (
                <li
                  key={entry.id}
                  className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold sm:text-base">{entry.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t("mgr.updated").replace("{date}", dates.format(new Date(entry.updatedAt)))}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    className="min-h-9"
                    disabled={busyId !== null}
                    onClick={() => void exportDoc(entry)}
                  >
                    <Download aria-hidden />
                    {busyId === entry.id ? t("common.loading") : t("export.action")}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}

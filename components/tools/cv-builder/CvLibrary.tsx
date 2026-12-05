import { Copy, FolderOpen, RefreshCw, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { TranslationKey } from "@/data/translations"
import type { CvSummary } from "@/lib/cv-builder"

export function CvLibrary({
  items,
  loading,
  unavailable,
  busy,
  currentId,
  refresh,
  open,
  duplicate,
  remove,
}: {
  items: CvSummary[]
  loading: boolean
  unavailable: TranslationKey | null
  busy: boolean
  currentId?: string
  refresh: () => void
  open: (entry: CvSummary) => void
  duplicate: (entry: CvSummary) => void
  remove: (entry: CvSummary) => void
}) {
  const { t, language } = useTranslations()
  const dates = new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-GB", {
    dateStyle: "medium",
  })
  return (
    <details className="min-w-0 rounded-xl border border-border bg-surface">
      <summary className="cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold">
        {t("cv.savedList")}
      </summary>
      <div className="flex flex-col gap-3 border-t border-border p-4">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="min-h-9 self-start"
          disabled={loading || busy}
          onClick={refresh}
        >
          <RefreshCw aria-hidden />
          {t("cv.refresh")}
        </Button>
        {loading && (
          <p role="status" className="text-sm text-muted-foreground">
            {t("common.loading")}
          </p>
        )}
        {unavailable && (
          <p role="status" className="text-sm text-muted-foreground">
            {t(unavailable)}
          </p>
        )}
        {!loading && !unavailable && !items.length && (
          <p className="text-sm text-muted-foreground">{t("cv.noSaved")}</p>
        )}
        {items.length > 0 && (
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li
                key={item.id}
                aria-current={currentId === item.id ? "true" : undefined}
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background p-2.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium break-words">
                    {item.title}
                  </p>
                  <time
                    className="text-xs text-muted-foreground"
                    dateTime={item.updatedAt}
                  >
                    {dates.format(new Date(item.updatedAt))}
                  </time>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => open(item)}
                  >
                    <FolderOpen aria-hidden />
                    {t("cv.editSaved")}
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t("cv.duplicate")}
                    title={t("cv.duplicate")}
                    disabled={busy}
                    onClick={() => duplicate(item)}
                  >
                    <Copy aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    className="text-destructive"
                    aria-label={t("cv.delete")}
                    title={t("cv.delete")}
                    disabled={busy}
                    onClick={() => remove(item)}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  )
}

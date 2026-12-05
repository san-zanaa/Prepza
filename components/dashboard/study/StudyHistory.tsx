"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { StudySession } from "@/types"
import { useStudyFormat } from "./useStudyFormat"

interface Props {
  sessions: StudySession[]
  hasMore: boolean
  loading: boolean
  error: boolean
  loadMore: () => void
}

export function StudyHistory({
  sessions,
  hasMore,
  loading,
  error,
  loadMore,
}: Props) {
  const { t } = useTranslations()
  const { date, duration } = useStudyFormat()
  return (
    <section aria-labelledby="study-history" className="min-w-0 space-y-3">
      <h3 id="study-history" className="font-semibold">
        {t("study.history")}
      </h3>
      {sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("study.empty")}</p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {sessions.map((session) => (
            <li
              key={session._id}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2.5 text-sm"
            >
              <div className="min-w-0">
                <p className="font-medium break-words">
                  {session.subject || t("study.noSubject")}
                </p>
                <time
                  className="text-xs text-muted-foreground"
                  dateTime={session.startedAt}
                >
                  {date(session.startedAt)}
                </time>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge>
                  {t(
                    session.source === "pomodoro"
                      ? "study.tabPomodoro"
                      : "study.sourceFull"
                  )}
                </Badge>
                <span className="text-muted-foreground">
                  {duration(session.durationSeconds)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {t("study.historyError")}
        </p>
      )}
      {hasMore && (
        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={loadMore}
        >
          {t(loading ? "study.loading" : error ? "study.retry" : "study.more")}
        </Button>
      )}
    </section>
  )
}

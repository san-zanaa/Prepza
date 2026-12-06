"use client"

import Link from "next/link"
import { BookOpen } from "lucide-react"
import { useCallback, useId, useState, type KeyboardEvent } from "react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { useStudySummary } from "@/hooks/useStudySummary"
import { isPomodoroRunning, usePomodoro } from "@/hooks/usePomodoro"
import { usePomodoroSettings } from "@/hooks/usePomodoroSettings"
import { isStudyTimerRunning, useStudyTimer } from "@/hooks/useStudyTimer"
import { DailyGoal } from "./DailyGoal"
import { PomodoroTimer } from "./PomodoroTimer"
import { StreakCalendar } from "./StreakCalendar"
import { StudyHistory } from "./StudyHistory"
import { StudyStats } from "./StudyStats"
import { StudyTimer } from "./StudyTimer"
import { XpBadge } from "./XpBadge"

const tabs = ["pomodoro", "full"] as const
type StudyTab = (typeof tabs)[number]

export function StrictStudy({ userId }: { userId: string }) {
  const { t } = useTranslations()
  const { snapshot, status, refresh, loadMore, loadingMore, historyError } =
    useStudySummary()
  const [tab, setTab] = useState<StudyTab>("pomodoro")
  const tabId = useId()
  const canStartFull = useCallback(() => !isPomodoroRunning(userId), [userId])
  const canStartPomodoro = useCallback(
    () => !isStudyTimerRunning(userId),
    [userId]
  )
  const full = useStudyTimer(userId, refresh, canStartFull)
  const settings = usePomodoroSettings(userId)
  const pomodoro = usePomodoro({
    userId,
    settings: settings.settings,
    blocked: full.running,
    canStart: canStartPomodoro,
    onSaved: refresh,
  })
  const signedOut = status === "auth"

  function moveTab(event: KeyboardEvent<HTMLElement>, current: StudyTab) {
    let next: StudyTab
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":
        next = current === "pomodoro" ? "full" : "pomodoro"
        break
      case "Home":
        next = "pomodoro"
        break
      case "End":
        next = "full"
        break
      default:
        return
    }
    event.preventDefault()
    setTab(next)
    document.getElementById(`${tabId}-${next}`)?.focus()
  }
  return (
    <section
      aria-labelledby="study-heading"
      className="min-w-0 space-y-5 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <BookOpen className="size-5" aria-hidden />
          </span>
          <h2
            id="study-heading"
            className="text-xl font-semibold tracking-tight sm:text-2xl"
          >
            {t("study.title")}
          </h2>
        </div>
        {snapshot && !signedOut && <XpBadge summary={snapshot.summary} />}
      </header>
      {signedOut && (
        <p role="alert" className="text-sm text-muted-foreground">
          {t("study.signInRequired")}{" "}
          <Link className="font-medium text-brand underline" href="/sign-in">
            {t("auth.signIn")}
          </Link>
        </p>
      )}
      {status === "error" && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 text-sm text-destructive"
        >
          <p>{t("study.loadError")}</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void refresh()}
          >
            {t("study.retry")}
          </Button>
        </div>
      )}
      <div
        className="flex flex-wrap gap-1 rounded-xl border border-border bg-muted p-1 sm:w-fit"
        role="tablist"
        aria-label={t("study.timerModes")}
      >
        {tabs.map((mode) => (
          <Button
            key={mode}
            id={`${tabId}-${mode}`}
            type="button"
            role="tab"
            aria-selected={tab === mode}
            aria-controls={`${tabId}-panel-${mode}`}
            tabIndex={tab === mode ? 0 : -1}
            variant={tab === mode ? "outline" : "ghost"}
            onClick={() => setTab(mode)}
            onKeyDown={(event) => moveTab(event, mode)}
          >
            {t(mode === "pomodoro" ? "study.tabPomodoro" : "study.tabFull")}
          </Button>
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className={tab === "pomodoro" ? "lg:col-span-2" : undefined}>
          <div
            id={`${tabId}-panel-pomodoro`}
            role="tabpanel"
            aria-labelledby={`${tabId}-pomodoro`}
            tabIndex={0}
            hidden={tab !== "pomodoro"}
          >
            <PomodoroTimer settings={settings} timer={pomodoro} signedIn />
          </div>
          <div
            id={`${tabId}-panel-full`}
            role="tabpanel"
            aria-labelledby={`${tabId}-full`}
            tabIndex={0}
            hidden={tab !== "full"}
          >
            <StudyTimer
              controller={full}
              blocked={pomodoro.running}
              subjects={[
                ...new Set(
                  snapshot?.sessions.flatMap((session) =>
                    session.subject ? [session.subject] : []
                  )
                ),
              ]}
            />
          </div>
        </div>
        {snapshot && !signedOut ? (
          <DailyGoal summary={snapshot.summary} refresh={refresh} />
        ) : (
          status === "loading" && (
            <div
              role="status"
              className="h-44 daisy-skeleton rounded-xl border border-border bg-muted [--color-base-300:var(--muted)]"
            >
              <span className="sr-only">{t("study.loading")}</span>
            </div>
          )
        )}
      </div>
      {snapshot && !signedOut && (
        <div className="space-y-5" aria-busy={status === "loading"}>
          <StudyStats summary={snapshot.summary} />
          <StreakCalendar days={snapshot.calendar} today={snapshot.today} />
          <StudyHistory
            sessions={snapshot.sessions}
            hasMore={Boolean(snapshot.cursor)}
            loading={loadingMore || status === "loading"}
            error={historyError}
            loadMore={loadMore}
          />
        </div>
      )}
    </section>
  )
}

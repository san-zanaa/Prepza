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
import styles from "./FocusWorkspace.module.css"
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
      className={`${styles.workspace} min-w-0 rounded-3xl border border-border shadow-[var(--shadow-card)]`}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <BookOpen className="size-6" aria-hidden />
          </span>
          <h1
            id="study-heading"
            className="font-sans text-2xl font-semibold tracking-tight sm:text-[1.75rem]"
          >
            {t("study.title")}
          </h1>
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
      <div className={styles.columns}>
        <div className="min-w-0">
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

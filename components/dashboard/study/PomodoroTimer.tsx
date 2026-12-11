"use client"

import { Pause, Play, RotateCcw, Settings, SkipForward } from "lucide-react"
import { useId, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import type { usePomodoro } from "@/hooks/usePomodoro"
import type { usePomodoroSettings } from "@/hooks/usePomodoroSettings"
import { PomodoroSettings } from "./PomodoroSettings"

export function PomodoroTimer({
  timer,
  settings,
  signedIn,
}: {
  timer: ReturnType<typeof usePomodoro>
  settings: ReturnType<typeof usePomodoroSettings>
  signedIn?: boolean
}) {
  const { t, language } = useTranslations()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const settingsId = useId()
  const gearId = useId()
  const digits = (value: number) =>
    localizeNumber(value, language).padStart(2, localizeNumber(0, language))
  const clock =
    digits(Math.floor(timer.remainingSeconds / 60)) +
    ":" +
    digits(timer.remainingSeconds % 60)
  const label = t(`study.pomodoro.${timer.phase}`)

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="font-semibold" aria-live="polite">
          {label}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm text-muted-foreground">
            {t(
              timer.rounds === 1
                ? "study.pomodoro.round"
                : "study.pomodoro.rounds"
            ).replace("{count}", localizeNumber(timer.rounds, language))}
          </p>
          <Button
            id={gearId}
            type="button"
            size="icon"
            variant="ghost"
            aria-label={t("study.pomodoro.settings")}
            aria-expanded={settingsOpen}
            aria-controls={settingsId}
            onClick={() => setSettingsOpen((open) => !open)}
          >
            <Settings aria-hidden />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p
          role="timer"
          aria-label={t("study.pomodoro.remaining")}
          className="text-5xl font-semibold tracking-tight tabular-nums"
        >
          {clock}
        </p>
        <progress
          aria-label={t("study.pomodoro.progress")}
          max={timer.phaseSeconds}
          value={timer.phaseSeconds - timer.remainingSeconds}
          className="block h-2 w-full overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-brand"
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="lg"
            disabled={!timer.running && timer.blocked}
            onClick={timer.running ? timer.pause : timer.start}
          >
            {timer.running ? <Pause aria-hidden /> : <Play aria-hidden />}
            {t(
              timer.running
                ? "study.pause"
                : timer.paused
                  ? "study.resume"
                  : "study.start"
            )}
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={timer.reset}
          >
            <RotateCcw aria-hidden />
            {t("study.pomodoro.reset")}
          </Button>
          <Button type="button" size="lg" variant="ghost" onClick={timer.skip}>
            <SkipForward aria-hidden />
            {t("study.pomodoro.skip")}
          </Button>
        </div>
        {signedIn && (
          <p className="text-xs text-muted-foreground">
            {t("study.pomodoro.goalNote")}
          </p>
        )}
        {!timer.running && timer.blocked && (
          <p role="status" className="text-sm text-muted-foreground">
            {t("study.timerBusy")}
          </p>
        )}
        {timer.syncError && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-2 text-sm text-destructive"
          >
            {t("study.sessionError")}
            <Button
              type="button"
              variant="outline"
              onClick={() => void timer.sync()}
            >
              {t("study.retry")}
            </Button>
          </div>
        )}
        <PomodoroSettings
          controller={settings}
          id={settingsId}
          labelledBy={gearId}
          hidden={!settingsOpen}
        />
      </CardContent>
    </Card>
  )
}

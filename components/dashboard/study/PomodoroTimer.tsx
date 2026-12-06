"use client"

import { Pause, Play, RotateCcw, SkipForward } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { phaseFields, type usePomodoro } from "@/hooks/usePomodoro"
import type { usePomodoroSettings } from "@/hooks/usePomodoroSettings"
import { pomodoroDefaults, pomodoroLimits } from "@/lib/pomodoro-settings"
import { InlineNumberEditor } from "./InlineNumberEditor"

const phases = ["focus", "shortBreak", "longBreak"] as const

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
  const digits = (value: number) =>
    localizeNumber(value, language).padStart(2, localizeNumber(0, language))
  const clock =
    digits(Math.floor(timer.remainingSeconds / 60)) +
    ":" +
    digits(timer.remainingSeconds % 60)
  const label = t(`study.pomodoro.${timer.phase}`)
  const field = phaseFields[timer.phase]
  const { settings: configuration, status, save, load } = settings
  const busy = status === "saving" || status === "loading"

  const progress = Math.round(
    (100 * (timer.phaseSeconds - timer.remainingSeconds)) / timer.phaseSeconds
  )

  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="min-w-0 space-y-4">
          <div
            role="group"
            aria-label={t("study.pomodoro.phases")}
            className="flex flex-wrap justify-center gap-1.5"
          >
            {phases.map((phase) => (
              <Button
                key={phase}
                type="button"
                size="sm"
                variant={timer.phase === phase ? "secondary" : "ghost"}
                aria-pressed={timer.phase === phase}
                disabled={timer.running}
                onClick={() => timer.selectPhase(phase)}
              >
                {t(`study.pomodoro.${phase}`)}
              </Button>
            ))}
          </div>
          <div
            className="relative mx-auto aspect-square w-full max-w-56 rounded-full p-2.5"
            style={{
              background: `conic-gradient(var(--brand) ${progress}%, var(--border) 0)`,
            }}
          >
            <div
              role="progressbar"
              aria-label={t("study.pomodoro.progress")}
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="pointer-events-none absolute inset-0 rounded-full"
            />
            <div className="flex size-full flex-col items-center justify-center gap-1 rounded-full bg-surface px-3 text-center">
              <h3
                className="text-sm font-semibold text-brand"
                aria-live="polite"
              >
                {label}
              </h3>
              <InlineNumberEditor
                key={field}
                label={t("study.pomodoro.minutes")}
                editLabel={t("study.pomodoro.editTime")}
                value={configuration[field]}
                {...pomodoroLimits[field]}
                integer
                disabled={busy}
                onSave={(value) => save({ [field]: value })}
                readout={
                  <p
                    role="timer"
                    aria-label={t("study.pomodoro.remaining")}
                    className={
                      timer.remainingSeconds >= 6000
                        ? "text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl"
                        : "text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl"
                    }
                  >
                    {clock}
                  </p>
                }
              />
            </div>
          </div>
          <InlineNumberEditor
            label={t("study.pomodoro.roundsBeforeLongBreak")}
            value={configuration.roundsBeforeLongBreak}
            {...pomodoroLimits.roundsBeforeLongBreak}
            integer
            disabled={busy}
            onSave={(value) => save({ roundsBeforeLongBreak: value })}
            readoutSuffix={
              <span className="text-sm text-muted-foreground">
                {t("study.pomodoro.roundsUnit")}
              </span>
            }
            readout={
              <p className="text-sm text-muted-foreground">
                {t("study.pomodoro.cycleRounds")
                  .replace("{count}", localizeNumber(timer.rounds, language))
                  .replace(
                    "{target}",
                    localizeNumber(
                      configuration.roundsBeforeLongBreak,
                      language
                    )
                  )}
              </p>
            }
          />
          <div className="flex flex-wrap justify-center gap-2">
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
            <Button
              type="button"
              size="lg"
              variant="ghost"
              onClick={timer.skip}
            >
              <SkipForward aria-hidden />
              {t("study.pomodoro.skip")}
            </Button>
          </div>
          <div className="text-center">
            <Button
              type="button"
              variant="link"
              size="sm"
              disabled={busy}
              onClick={() => void save(pomodoroDefaults)}
            >
              {t("study.pomodoro.restoreDefaults")}
            </Button>
          </div>
          {status === "loadError" && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-2 text-sm text-destructive"
            >
              {t("study.pomodoro.settingsLoadError")}
              <Button
                type="button"
                variant="outline"
                onClick={() => void load()}
              >
                {t("study.retry")}
              </Button>
            </div>
          )}
          {status === "saveError" && (
            <p role="alert" className="text-sm text-destructive">
              {t("study.pomodoro.settingsSaveError")}
            </p>
          )}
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
        </div>
      </CardContent>
    </Card>
  )
}

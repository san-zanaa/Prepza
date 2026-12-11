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

  const progress = Math.max(
    0,
    Math.min(
      100,
      (100 * (timer.phaseSeconds - timer.remainingSeconds)) / timer.phaseSeconds
    )
  )
  const circumference = 2 * Math.PI * 45
  const progressOffset = circumference * (1 - progress / 100)

  return (
    <Card className="pond-card overflow-hidden rounded-3xl border-border/60 bg-transparent shadow-[var(--shadow-card)]">
      <CardContent className="p-4 sm:p-6 lg:p-7">
        <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col items-center gap-5">
          <div className="flex w-full flex-col items-center gap-6 rounded-3xl border border-border/50 bg-background/20 px-3 py-5 sm:px-5 sm:py-7">
            <div
              role="group"
              aria-label={t("study.pomodoro.phases")}
              className="flex w-full max-w-md flex-nowrap justify-center gap-1 rounded-full border border-border/60 bg-background/45 p-1 shadow-sm backdrop-blur-sm"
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
                  className="min-w-0 flex-1 rounded-full px-1.5 text-xs sm:px-3 sm:text-sm"
                >
                  {t(`study.pomodoro.${phase}`)}
                </Button>
              ))}
            </div>
            <div
              className="focus-timer-orbit relative mx-auto aspect-square w-full max-w-[19rem]"
              data-running={timer.running}
            >
              <div aria-hidden="true" className="focus-timer-aura absolute inset-3 rounded-full" />
              <div
                role="progressbar"
                aria-label={t("study.pomodoro.progress")}
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="pointer-events-none absolute inset-0"
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 size-full -rotate-90"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="var(--brand)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={progressOffset}
                  className="focus-timer-progress"
                />
              </svg>
              <div className="focus-timer-face absolute inset-[6%] flex flex-col items-center justify-center rounded-full border border-white/50 bg-surface/90 px-3 text-center shadow-[inset_0_2px_12px_rgba(18,52,40,0.08),0_8px_28px_rgba(18,52,40,0.08)] backdrop-blur-xl">
                <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-brand" aria-live="polite">
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${timer.running ? "bg-positive shadow-[0_0_0_4px_color-mix(in_srgb,var(--positive)_14%,transparent)]" : "bg-muted-foreground/55"}`}
                  />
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
                          ? "text-4xl font-semibold tracking-[-0.055em] tabular-nums text-foreground sm:text-5xl"
                          : "text-5xl font-semibold tracking-[-0.06em] tabular-nums text-foreground sm:text-6xl"
                      }
                    >
                      {clock}
                    </p>
                  }
                />
              </div>
            </div>
          </div>

          <div className="flex w-full max-w-2xl min-w-0 flex-col gap-4">
            <div className="pond-card flex flex-col gap-1.5 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-sm font-medium text-foreground">
                {t("study.pomodoro.roundsBeforeLongBreak")}
              </p>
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
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                size="lg"
                disabled={!timer.running && timer.blocked}
                onClick={timer.running ? timer.pause : timer.start}
                className="h-11 min-w-36 flex-1 rounded-xl shadow-[0_8px_20px_color-mix(in_srgb,var(--brand)_22%,transparent)]"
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
                className="h-11 rounded-xl"
              >
                <RotateCcw aria-hidden />
                {t("study.pomodoro.reset")}
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={timer.skip}
                className="h-11 rounded-xl"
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
        </div>
      </CardContent>
    </Card>
  )
}

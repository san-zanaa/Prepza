"use client"

import { Pause, Play, RotateCcw, SkipForward } from "lucide-react"
import type { CSSProperties } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { phaseFields, type usePomodoro } from "@/hooks/usePomodoro"
import type { usePomodoroSettings } from "@/hooks/usePomodoroSettings"
import { pomodoroDefaults, pomodoroLimits } from "@/lib/pomodoro-settings"
import styles from "./FocusWorkspace.module.css"
import { InlineNumberEditor } from "./InlineNumberEditor"

const phases = ["focus", "shortBreak", "longBreak"] as const
const actionClass =
  "h-auto min-h-11 gap-2 rounded-xl px-3 py-1.5 whitespace-normal"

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
  const field = phaseFields[timer.phase]
  const target = settings.settings.roundsBeforeLongBreak
  const busy = settings.status === "saving" || settings.status === "loading"
  const elapsed = timer.phaseSeconds - timer.remainingSeconds
  const dialStyle = {
    "--elapsed": `${(elapsed / timer.phaseSeconds) * 100}%`,
  } as CSSProperties

  return (
    <Card
      className={`${styles.timerCard} flex min-w-0 flex-col items-center gap-3 rounded-2xl px-3 py-4 text-center sm:px-5`}
    >
      <div
        role="group"
        aria-label={t("study.pomodoro.phases")}
        className="flex flex-wrap justify-center gap-1 sm:gap-2"
      >
        {phases.map((phase) => (
          <Button
            key={phase}
            type="button"
            variant={timer.phase === phase ? "secondary" : "ghost"}
            aria-pressed={timer.phase === phase}
            disabled={timer.running && timer.phase !== phase}
            onClick={() => timer.selectPhase(phase)}
            className="h-auto min-h-9 rounded-xl px-2 py-1.5 font-medium whitespace-normal sm:px-3"
          >
            {t(`study.pomodoro.${phase}`)}
          </Button>
        ))}
      </div>
      <div className={styles.dial} style={dialStyle}>
        <div className="w-full min-w-0 px-2">
          <p className="mb-1 font-semibold" aria-live="polite">
            {t(`study.pomodoro.${timer.phase}`)}
          </p>
          <InlineNumberEditor
            key={field}
            label={t(`study.pomodoro.${field}`)}
            editLabel={t("study.pomodoro.editTime")}
            value={settings.settings[field]}
            {...pomodoroLimits[field]}
            integer
            disabled={busy}
            onSave={(value) => settings.save({ [field]: value })}
            readout={
              <p
                role="timer"
                aria-label={t("study.pomodoro.remaining")}
                className={`${clock.length > 5 ? styles.longClock : styles.clock} leading-none font-semibold tracking-tight tabular-nums`}
              >
                {clock}
              </p>
            }
          />
        </div>
        <progress
          aria-label={t("study.pomodoro.progress")}
          max={timer.phaseSeconds}
          value={elapsed}
          className="sr-only"
        />
      </div>
      <InlineNumberEditor
        label={t("study.pomodoro.roundsBeforeLongBreak")}
        value={target}
        {...pomodoroLimits.roundsBeforeLongBreak}
        integer
        disabled={busy}
        onSave={(value) => settings.save({ roundsBeforeLongBreak: value })}
        readout={
          <p className="tabular-nums">
            {t("study.pomodoro.cycleRounds")
              .replace("{count}", localizeNumber(timer.rounds, language))
              .replace("{target}", localizeNumber(target, language))}
          </p>
        }
        readoutSuffix={<span>{t("study.pomodoro.roundsUnit")}</span>}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          type="button"
          size="lg"
          className={actionClass}
          disabled={!timer.running && timer.blocked}
          onClick={timer.running ? timer.pause : timer.start}
        >
          {timer.running ? (
            <Pause className="size-5" aria-hidden />
          ) : (
            <Play className="size-5" aria-hidden />
          )}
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
          className={actionClass}
          onClick={timer.reset}
        >
          <RotateCcw className="size-5" aria-hidden />
          {t("study.pomodoro.reset")}
        </Button>
        <Button
          type="button"
          size="lg"
          variant="ghost"
          className={actionClass}
          onClick={timer.skip}
        >
          <SkipForward className="size-5" aria-hidden />
          {t("study.pomodoro.skip")}
        </Button>
      </div>
      <Button
        type="button"
        variant="ghost"
        className="h-auto min-h-9 px-3 py-1.5 whitespace-normal"
        disabled={busy}
        onClick={() => void settings.save(pomodoroDefaults)}
      >
        {t("study.pomodoro.restoreDefaults")}
      </Button>
      {timer.running || timer.paused ? (
        <p className="text-sm text-muted-foreground">
          {t("study.pomodoro.nextPhaseSettings")}
        </p>
      ) : null}
      {signedIn && (
        <p className="text-sm text-muted-foreground">
          {t("study.pomodoro.goalNote")}
        </p>
      )}
      {!timer.running && timer.blocked && (
        <p role="status" className="text-sm text-muted-foreground">
          {t("study.timerBusy")}
        </p>
      )}
      {settings.status === "loading" && (
        <p role="status" className="text-sm text-muted-foreground">
          {t("study.loading")}
        </p>
      )}
      {settings.status === "loadError" && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-center gap-2 text-sm text-destructive"
        >
          {t("study.pomodoro.settingsLoadError")}
          <Button
            type="button"
            variant="outline"
            onClick={() => void settings.load()}
          >
            {t("study.retry")}
          </Button>
        </div>
      )}
      {settings.status === "saveError" && (
        <p role="alert" className="text-sm text-destructive">
          {t("study.pomodoro.settingsSaveError")}
        </p>
      )}
      {timer.syncError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-center gap-2 text-sm text-destructive"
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
    </Card>
  )
}

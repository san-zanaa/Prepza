"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber, type TranslationKey } from "@/data/translations"
import type { usePomodoroSettings } from "@/hooks/usePomodoroSettings"
import {
  pomodoroDefaults,
  pomodoroFields,
  pomodoroLimits,
  validPomodoroValue,
} from "@/lib/pomodoro-settings"
import type { PomodoroConfiguration } from "@/types"

const labels = {
  focusMinutes: "study.pomodoro.focusMinutes",
  shortBreakMinutes: "study.pomodoro.shortBreakMinutes",
  longBreakMinutes: "study.pomodoro.longBreakMinutes",
  roundsBeforeLongBreak: "study.pomodoro.roundsBeforeLongBreak",
} satisfies Record<keyof PomodoroConfiguration, TranslationKey>

function parseNumber(value: string) {
  const normalized = value
    .trim()
    .replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6))
  return /^\d+$/.test(normalized) ? Number(normalized) : NaN
}

export function PomodoroSettings({
  controller,
  id,
  labelledBy,
  hidden,
}: {
  controller: ReturnType<typeof usePomodoroSettings>
  id: string
  labelledBy: string
  hidden: boolean
}) {
  const { t, language } = useTranslations()
  const { settings, status, save, load } = controller
  const [draft, setDraft] = useState<
    Partial<Record<keyof PomodoroConfiguration, string>>
  >({})
  const busy = status === "saving" || status === "loading"
  const valueFor = (field: keyof PomodoroConfiguration) =>
    draft[field] ?? localizeNumber(settings[field], language)
  const values = { ...settings }
  for (const field of pomodoroFields)
    values[field] = parseNumber(valueFor(field))
  const invalid = pomodoroFields.filter(
    (field) => !validPomodoroValue(field, values[field])
  )
  const edits = pomodoroFields.filter((field) => draft[field] !== undefined)

  async function commit(next: Partial<PomodoroConfiguration>) {
    if (busy) return
    if (await save(next)) setDraft({})
  }

  return (
    <div
      id={id}
      aria-labelledby={labelledBy}
      role="region"
      hidden={hidden}
      className="space-y-3 border-t border-border pt-4"
    >
      <p className="text-xs leading-relaxed text-muted-foreground">
        {t("study.pomodoro.nextPhaseSettings")}
      </p>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault()
          if (invalid.length || !edits.length) return
          const patch: Partial<PomodoroConfiguration> = {}
          for (const field of edits) patch[field] = values[field]
          void commit(patch)
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {pomodoroFields.map((field) => {
            const { min, max } = pomodoroLimits[field]
            const errorId = `${id}-${field}-error`
            const hasError = invalid.includes(field)
            return (
              <div key={field} className="space-y-1.5">
                <label className="flex flex-col gap-1.5 text-sm">
                  {t(labels[field])}
                  <Input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={valueFor(field)}
                    disabled={status === "saving"}
                    aria-invalid={hasError}
                    aria-describedby={hasError ? errorId : undefined}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        [field]: event.target.value,
                      }))
                    }
                  />
                </label>
                {hasError && (
                  <p id={errorId} className="text-xs text-destructive">
                    {t("study.pomodoro.settingsRange")
                      .replace("{min}", localizeNumber(min, language))
                      .replace("{max}", localizeNumber(max, language))}
                  </p>
                )}
              </div>
            )
          })}
        </div>
        {status === "loading" && (
          <p role="status" className="text-sm text-muted-foreground">
            {t("study.loading")}
          </p>
        )}
        {status === "loadError" && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-2 text-sm text-destructive"
          >
            {t("study.pomodoro.settingsLoadError")}
            <Button type="button" variant="outline" onClick={() => void load()}>
              {t("study.retry")}
            </Button>
          </div>
        )}
        {status === "saveError" && (
          <p role="alert" className="text-sm text-destructive">
            {t("study.pomodoro.settingsSaveError")}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            type="submit"
            disabled={busy || invalid.length > 0 || !edits.length}
          >
            {t(
              status === "saving"
                ? "study.saving"
                : "study.pomodoro.saveSettings"
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void commit(pomodoroDefaults)}
          >
            {t("study.pomodoro.restoreDefaults")}
          </Button>
        </div>
      </form>
    </div>
  )
}

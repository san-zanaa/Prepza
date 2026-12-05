"use client"

import { Target } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { updateStudyGoal } from "@/lib/study-api"
import type { StudySummary } from "@/types"

export function DailyGoal({
  summary,
  refresh,
}: {
  summary: StudySummary
  refresh: () => void
}) {
  const { t, language } = useTranslations()
  const [draft, setDraft] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<"invalid" | "save" | "auth" | null>(null)
  const { dailyGoalMinutes, todaySeconds, goalMetToday } = summary
  const hours = (seconds: number) =>
    localizeNumber(Number((seconds / 3600).toFixed(2)), language)

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (draft === null || saving) return
    const hours = Number(draft)
    if (
      !draft.trim() ||
      !Number.isFinite(hours) ||
      hours < 0.25 ||
      hours > 16
    ) {
      setError("invalid")
      return
    }
    setSaving(true)
    setError(null)
    try {
      const result = await updateStudyGoal({
        dailyGoalMinutes: Math.round(hours * 60),
      })
      if (result.success) {
        await refresh()
        setDraft(null)
      } else setError(result.code === "unauthorized" ? "auth" : "save")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="size-4 text-brand" aria-hidden />
          {t("study.goal")}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className={goalMetToday ? "font-medium text-positive" : "text-sm"}>
          {goalMetToday
            ? t("study.goalComplete")
            : t("study.goalProgress")
                .replace("{done}", hours(todaySeconds))
                .replace("{goal}", hours(dailyGoalMinutes * 60))}
        </p>
        <progress
          aria-label={t("study.goal")}
          className="block h-2.5 w-full overflow-hidden rounded-full bg-muted text-success [&::-moz-progress-bar]:bg-success [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-success"
          max={dailyGoalMinutes * 60}
          value={Math.min(todaySeconds, dailyGoalMinutes * 60)}
        />
        <form
          onSubmit={save}
          noValidate
          className="flex flex-wrap items-end gap-2"
        >
          <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm">
            {t("study.goalHours")}
            <Input
              type="number"
              inputMode="decimal"
              min={0.25}
              max={16}
              step="any"
              value={draft ?? Number((dailyGoalMinutes / 60).toFixed(2))}
              disabled={saving}
              onChange={(event) => {
                setDraft(event.target.value)
                setError(null)
              }}
              aria-invalid={error === "invalid"}
            />
          </label>
          <Button
            type="submit"
            variant="outline"
            disabled={saving || draft === null}
          >
            {t(saving ? "study.saving" : "study.saveGoal")}
          </Button>
        </form>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {t(
              error === "invalid"
                ? "study.goalInvalid"
                : error === "auth"
                  ? "study.signInRequired"
                  : "study.goalError"
            )
              .replace("{min}", localizeNumber(0.25, language))
              .replace("{max}", localizeNumber(16, language))}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

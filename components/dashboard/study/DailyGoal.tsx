"use client"

import { Target } from "lucide-react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { updateStudyGoal } from "@/lib/study-api"
import type { StudySummary } from "@/types"
import { InlineNumberEditor } from "./InlineNumberEditor"

export function DailyGoal({
  summary,
  refresh,
}: {
  summary: StudySummary
  refresh: () => void
}) {
  const { t, language } = useTranslations()
  const [error, setError] = useState<"save" | "auth" | null>(null)
  const { dailyGoalMinutes, todaySeconds, goalMetToday } = summary
  const hours = (seconds: number) =>
    localizeNumber(Number((seconds / 3600).toFixed(2)), language)

  async function save(hours: number) {
    setError(null)
    const result = await updateStudyGoal({
      dailyGoalMinutes: Math.round(hours * 60),
    })
    if (result.success) {
      await refresh()
      return true
    }
    setError(result.code === "unauthorized" ? "auth" : "save")
    return false
  }

  return (
    <Card className="pond-card rounded-3xl">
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
        <InlineNumberEditor
          label={t("study.goalHours")}
          value={Number((dailyGoalMinutes / 60).toFixed(2))}
          min={0.25}
          max={16}
          onSave={save}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {t(error === "auth" ? "study.signInRequired" : "study.goalError")}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

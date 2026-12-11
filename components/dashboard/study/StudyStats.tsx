"use client"

import { Flame } from "lucide-react"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import type { StudySummary } from "@/types"
import { useStudyFormat } from "./useStudyFormat"

export function StudyStats({ summary }: { summary: StudySummary }) {
  const { t, language } = useTranslations()
  const { duration } = useStudyFormat()
  const days = (value: number) =>
    t("study.days").replace("{count}", localizeNumber(value, language))
  const stats = [
    { label: t("study.today"), value: duration(summary.todaySeconds) },
    { label: t("study.week"), value: duration(summary.weekSeconds) },
    { label: t("study.month"), value: duration(summary.monthSeconds) },
    {
      label: t("study.currentStreak"),
      value: days(summary.currentStreak),
      flame: true,
    },
    { label: t("study.longestStreak"), value: days(summary.longestStreak) },
  ]
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-border bg-background px-3 py-3"
        >
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {stat.flame && <Flame className="size-4 text-brand" aria-hidden />}
            {stat.label}
          </dt>
          <dd className="mt-1 text-sm font-semibold">{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}

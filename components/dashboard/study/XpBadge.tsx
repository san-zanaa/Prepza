"use client"

import { Zap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import type { StudySummary } from "@/types"

export function XpBadge({ summary }: { summary: StudySummary }) {
  const { t, language } = useTranslations()
  const number = (value: number) => localizeNumber(value, language)
  const next = summary.nextMilestone
  const milestone = next
    ? t("study.milestone")
        .replace(
          "{progress}",
          number(Math.min(summary.currentStreak, next.days))
        )
        .replace("{days}", number(next.days))
        .replace("{xp}", number(next.xp))
    : t("study.allMilestones")
  return (
    <div className="flex flex-col items-start gap-1.5 sm:items-end">
      <Badge className="gap-1.5">
        <Zap className="size-3.5" aria-hidden />
        {t("study.levelXp")
          .replace("{level}", number(summary.level))
          .replace("{xp}", number(summary.xp))}
      </Badge>
      <p className="text-xs text-muted-foreground">{milestone}</p>
      {next && (
        <progress
          aria-label={milestone}
          max={next.days}
          value={Math.min(summary.currentStreak, next.days)}
          className="h-1.5 w-full max-w-40 overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-brand"
        />
      )}
    </div>
  )
}

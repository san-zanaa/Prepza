"use client"

import Link from "next/link"
import { Flame, Target, Timer } from "lucide-react"
import { type ReactNode } from "react"

import { useStudyFormat } from "@/components/dashboard/study/useStudyFormat"
import { Button, buttonVariants } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { useStudySummary } from "@/hooks/useStudySummary"
import { cn } from "@/lib/utils"
import type { SessionUser, StudyDay } from "@/types"

const skeletonWidths = ["w-24", "w-20", "w-28", "w-24"] as const

const barHeights = ["5px", "8px", "11px", "14px", "18px"] as const
const barFills = [
  "bg-muted",
  "bg-success/35",
  "bg-success/60",
  "bg-success/85",
  "bg-success",
] as const

function activityLevel(day: StudyDay) {
  if (day.goalMet) return 4
  if (day.totalSeconds === 0) return 0
  if (day.goalSecondsSnapshot <= 0) return 1
  return Math.min(
    3,
    Math.ceil((day.totalSeconds / day.goalSecondsSnapshot) * 3)
  )
}

/** The last seven calendar days ending on `today`, padded when the API has a gap. */
function lastSevenDays(
  today: string,
  calendar: StudyDay[],
  goalSeconds: number
): StudyDay[] {
  const byKey = new Map(calendar.map((day) => [day.dateKey, day]))
  const anchor = new Date(`${today}T12:00:00Z`)
  const days: StudyDay[] = []
  for (let back = 6; back >= 0; back--) {
    const date = new Date(anchor)
    date.setUTCDate(date.getUTCDate() - back)
    const dateKey = date.toISOString().slice(0, 10)
    days.push(
      byKey.get(dateKey) ?? {
        dateKey,
        totalSeconds: 0,
        goalSecondsSnapshot: goalSeconds,
        goalMet: false,
      }
    )
  }
  return days
}

function StatBlock({
  label,
  icon,
  value,
}: {
  label: string
  icon: ReactNode
  value: string
}) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-2 sm:block">
      <p className="flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground">
        {icon}
        {label}
      </p>
      <p className="text-base font-semibold text-foreground tabular-nums sm:mt-0.5">
        {value}
      </p>
    </div>
  )
}

function SignInInvite() {
  const { t } = useTranslations()

  return (
    <section
      aria-labelledby="home-streak-heading"
      className="pond-card pond-float-soft p-5 sm:p-6"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2
            id="home-streak-heading"
            className="display-type flex items-center gap-2.5 text-xl font-semibold tracking-tight text-foreground"
          >
            <span
              aria-hidden
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand sm:size-8"
            >
              <Flame className="size-4" />
            </span>
            {t("dashboard.streakSignInTitle")}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-snug text-muted-foreground">
            {t("dashboard.streakSignInBody")}
          </p>
        </div>
        <Link
          href="/sign-in"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-10 shrink-0 rounded-full px-5 text-sm font-semibold"
          )}
        >
          {t("dashboard.streakSignInCta")}
        </Link>
      </div>
    </section>
  )
}

function StreakOverview() {
  const { t, language } = useTranslations()
  const { duration, date } = useStudyFormat()
  const { snapshot, status, refresh } = useStudySummary()

  if (status === "auth") return <SignInInvite />

  const summary = snapshot?.summary
  const loading = status === "loading" && !snapshot
  const failed = status === "error" && !snapshot
  const goalSeconds = (summary?.dailyGoalMinutes ?? 0) * 60
  const percent =
    goalSeconds > 0
      ? Math.min(100, Math.round(((summary?.todaySeconds ?? 0) / goalSeconds) * 100))
      : 0
  const week = snapshot
    ? lastSevenDays(snapshot.today, snapshot.calendar, goalSeconds)
    : []
  const studiedDays = week.filter((day) => day.totalSeconds > 0).length
  const describe = (day: StudyDay) =>
    t("study.calendarDetail")
      .replace("{date}", date(`${day.dateKey}T12:00:00Z`))
      .replace("{duration}", duration(day.totalSeconds))
      .replace(
        "{status}",
        t(
          day.goalMet
            ? "study.goalComplete"
            : day.totalSeconds
              ? "study.partial"
              : "study.noStudy"
        )
      )

  return (
    <section
      aria-labelledby="home-streak-heading"
      className="pond-card pond-float-soft p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-brand uppercase">
            <Flame className="size-3.5 shrink-0" aria-hidden />
            {t("dashboard.streakEyebrow")}
          </p>
          <h2
            id="home-streak-heading"
            className="display-type mt-1 text-xl font-semibold tracking-tight text-foreground"
          >
            {t("dashboard.streakHeading")}
          </h2>
        </div>

        <div
          className="grid grid-cols-2 gap-x-4 gap-y-2 sm:flex sm:flex-wrap sm:items-start sm:gap-x-6 sm:gap-y-0"
          aria-busy={loading}
        >
          {failed ? (
            <div className="col-span-2 flex flex-wrap items-center gap-3 text-sm text-destructive">
              <p>{t("study.loadError")}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refresh()}
              >
                {t("study.retry")}
              </Button>
            </div>
          ) : loading || !summary ? (
            <div
              className="col-span-2 flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-6"
              aria-hidden
            >
              <span className="sr-only">{t("study.loading")}</span>
              {skeletonWidths.map((width) => (
                <div key={width} className="min-w-0">
                  <div className={cn("h-3 rounded bg-muted", width)} />
                  <div className={cn("mt-1.5 h-4 rounded bg-muted", width)} />
                </div>
              ))}
            </div>
          ) : (
            <>
              <StatBlock
                label={t("study.currentStreak")}
                icon={
                  <Flame
                    className="hidden size-3.5 shrink-0 text-brand sm:block"
                    aria-hidden
                  />
                }
                value={t("study.days").replace(
                  "{count}",
                  localizeNumber(summary.currentStreak, language)
                )}
              />
              <StatBlock
                label={t("study.today")}
                icon={
                  <Timer
                    className="hidden size-3.5 shrink-0 text-brand sm:block"
                    aria-hidden
                  />
                }
                value={duration(summary.todaySeconds)}
              />
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 sm:block">
                <p className="flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground">
                  <Target
                    className="hidden size-3.5 shrink-0 text-brand sm:block"
                    aria-hidden
                  />
                  {t("study.goal")}
                </p>
                <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:mt-1.5 sm:w-32 sm:flex-none">
                  <progress
                    aria-label={t("study.goal")}
                    className="block h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted text-success [&::-moz-progress-bar]:bg-success [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-success"
                    max={goalSeconds}
                    value={Math.min(summary.todaySeconds, goalSeconds)}
                  />
                  <span
                    className={cn(
                      "text-xs font-semibold tabular-nums",
                      summary.goalMetToday ? "text-success" : "text-foreground"
                    )}
                  >
                    {localizeNumber(percent, language)}%
                  </span>
                </div>
              </div>
              <div className="flex min-w-0 items-center justify-between gap-2 sm:block">
                <p className="text-xs whitespace-nowrap text-muted-foreground">
                  {t("study.week")}
                </p>
                <div
                  role="img"
                  aria-label={t("dashboard.streakWeekLabel")
                    .replace("{done}", localizeNumber(studiedDays, language))
                    .replace("{total}", localizeNumber(week.length, language))}
                  className="flex h-[18px] items-end gap-0.5 sm:mt-1.5 sm:gap-1"
                >
                  {week.map((day) => {
                    const level = activityLevel(day)
                    return (
                      <span
                        key={day.dateKey}
                        title={describe(day)}
                        className={cn(
                          "w-2 shrink-0 rounded-full",
                          barFills[level]
                        )}
                        style={{ height: barHeights[level] }}
                      />
                    )
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

export function StudyStreakPanel({ user }: { user: SessionUser | null }) {
  if (!user) return <SignInInvite />
  return <StreakOverview key={user.id} />
}

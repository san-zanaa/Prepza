"use client"

import { useState, type KeyboardEvent } from "react"
import { useTranslations } from "@/contexts/PreferencesContext"
import { cn } from "@/lib/utils"
import type { StudyDay } from "@/types"
import { useStudyFormat } from "./useStudyFormat"

const colors = [
  "bg-background",
  "bg-[color-mix(in_srgb,var(--success)_25%,var(--background))]",
  "bg-[color-mix(in_srgb,var(--success)_50%,var(--background))]",
  "bg-[color-mix(in_srgb,var(--success)_75%,var(--background))]",
  "bg-success",
]

function level(day: StudyDay) {
  if (day.goalMet) return 4
  if (day.totalSeconds === 0) return 0
  return Math.min(
    3,
    Math.ceil((day.totalSeconds / day.goalSecondsSnapshot) * 3)
  )
}

export function StreakCalendar({
  days,
  today,
}: {
  days: StudyDay[]
  today: string
}) {
  const { t } = useTranslations()
  const { date, duration } = useStudyFormat()
  const [active, setActive] = useState(today)
  const [hovered, setHovered] = useState<string | null>(null)
  const focused = days.find((day) => day.dateKey === active) ?? days.at(-1)
  const selected = hovered
    ? (days.find((day) => day.dateKey === hovered) ?? focused)
    : focused
  const describe = (day: StudyDay) =>
    t("study.calendarDetail")
      .replace("{date}", date(day.dateKey + "T12:00:00Z"))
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

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const steps: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: -7,
      ArrowRight: 7,
    }
    if (!(event.key in steps)) return
    event.preventDefault()
    const next = Math.min(
      days.length - 1,
      Math.max(0, index + steps[event.key])
    )
    event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus()
  }

  return (
    <section aria-labelledby="study-calendar" className="min-w-0 space-y-3">
      <h3 id="study-calendar" className="font-semibold">
        {t("study.calendar")}
      </h3>
      <div dir="rtl" className="overflow-x-auto px-1 py-2">
        <div
          dir="ltr"
          role="group"
          aria-label={t("study.calendarKeys")}
          className="mr-auto grid w-max grid-flow-col grid-rows-7 gap-1 sm:gap-1.5"
        >
          {days.map((day, index) => (
            <button
              key={day.dateKey}
              type="button"
              title={describe(day)}
              aria-label={describe(day)}
              aria-current={day.dateKey === today ? "date" : undefined}
              tabIndex={day.dateKey === focused?.dateKey ? 0 : -1}
              onFocus={() => setActive(day.dateKey)}
              onClick={() => setActive(day.dateKey)}
              onMouseEnter={() => setHovered(day.dateKey)}
              onMouseLeave={() => setHovered(null)}
              onKeyDown={(event) => move(event, index)}
              className={cn(
                "size-4 rounded-[4px] border border-border sm:size-5",
                colors[level(day)],
                day.dateKey === today &&
                  "outline-2 outline-offset-1 outline-brand"
              )}
            />
          ))}
        </div>
      </div>
      <p className="min-h-5 text-xs text-muted-foreground">
        {selected && describe(selected)}
      </p>
      <ul className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
        {(
          ["study.noStudy", "study.partial", "study.goalComplete"] as const
        ).map((key, index) => (
          <li key={key} className="flex items-center gap-1.5">
            {(index === 1 ? [1, 2, 3] : [index === 0 ? 0 : 4]).map((shade) => (
              <span
                key={shade}
                aria-hidden
                className={cn(
                  "size-3 rounded-sm border border-border",
                  colors[shade]
                )}
              />
            ))}
            {t(key)}
          </li>
        ))}
      </ul>
    </section>
  )
}

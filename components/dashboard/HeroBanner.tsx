"use client"

import { ToolSearch } from "@/components/dashboard/ToolSearch"
import { usePreferences } from "@/contexts/PreferencesContext"
import { toolCategories, tools } from "@/data/tools"
import { localizeNumber, type TranslationKey } from "@/data/translations"

type HeroBannerProps = {
  userName: string
}

function getGreetingKey(): TranslationKey {
  const hour = new Date().getHours()
  if (hour < 12) return "dashboard.greeting.morning"
  if (hour < 17) return "dashboard.greeting.afternoon"
  return "dashboard.greeting.evening"
}

export function HeroBanner({ userName }: HeroBannerProps) {
  const { t, language } = usePreferences()

  const greetingKey = getGreetingKey()

  const stats = [
    {
      value: localizeNumber(tools.length, language),
      label: t("dashboard.stats.tools"),
    },
    {
      value: localizeNumber(toolCategories.length, language),
      label: t("dashboard.stats.categories"),
    },
    {
      value: localizeNumber(2, language),
      label: t("dashboard.stats.languages"),
    },
    {
      value: t("dashboard.stats.localValue"),
      label: t("dashboard.stats.local"),
    },
  ]

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-7">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-primary/10 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 -left-16 size-56 rounded-full bg-success/10 blur-2xl"
      />

      <div className="relative">
        <p
          className="text-sm font-medium text-primary"
          suppressHydrationWarning
        >
          {t(greetingKey)}, {userName}
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
          {t("dashboard.tagline")}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          {t("dashboard.intro")}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-background px-3.5 py-3"
            >
              <p className="text-lg font-semibold tracking-tight">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs text-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        <ToolSearch className="mt-5 w-full sm:max-w-md" />
      </div>
    </section>
  )
}

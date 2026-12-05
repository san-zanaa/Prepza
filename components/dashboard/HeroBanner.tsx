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
    <section className="rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
      <div className="px-5 py-6 sm:px-8 sm:py-8">
        <p
          className="text-sm font-medium text-brand"
          suppressHydrationWarning
        >
          {t(greetingKey)}, {userName}
        </p>
        <h1 className="mt-2 text-2xl leading-tight font-semibold tracking-tight text-foreground sm:text-4xl">
          {t("dashboard.tagline")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {t("dashboard.intro")}
        </p>

        <ToolSearch className="mt-5 w-full sm:max-w-md" />
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-b-2xl border-t border-border bg-border sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 bg-background px-5 py-4 sm:px-8"
          >
            <dt className="text-xs text-muted-foreground">{stat.label}</dt>
            <dd className="mt-1 text-lg font-semibold tracking-tight">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

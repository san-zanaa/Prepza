"use client"

import { usePreferences } from "@/contexts/PreferencesContext"
import { sectionsWithTools } from "@/data/sections"
import { tools } from "@/data/tools"
import { localizeNumber, type TranslationKey } from "@/data/translations"

type HeroBannerProps = {
  userName?: string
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
      value: localizeNumber(sectionsWithTools.length, language),
      label: t("dashboard.stats.sections"),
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
    <section className="pond-card pond-float-soft overflow-hidden">
      <div className="relative px-5 py-6 sm:px-8 sm:py-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(144,207,142,0.18),transparent)]"
        />
        <p className="text-sm font-medium text-brand" suppressHydrationWarning>
          {userName
            ? `${t(greetingKey)}, ${userName}`
            : t("dashboard.greeting.guest")}
        </p>
        <h2 className="display-type mt-2 max-w-3xl text-2xl leading-tight font-semibold tracking-tight text-foreground sm:text-4xl">
          {t("dashboard.tagline")}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {t("dashboard.intro")}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 border-t border-border/80 px-5 py-5 sm:grid-cols-4 sm:px-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 rounded-xl border border-border/70 bg-white/45 px-4 py-3 backdrop-blur-[2px] dark:bg-white/5"
          >
            <dt className="text-xs font-medium text-muted-foreground">{stat.label}</dt>
            <dd className="mt-1.5 text-xl font-semibold tracking-tight text-foreground">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

"use client"

import { useEffect, useState } from "react"

import { usePreferences } from "@/contexts/PreferencesContext"
import { sectionsWithTools } from "@/data/sections"
import { tools } from "@/data/tools"
import { localizeNumber, type TranslationKey } from "@/data/translations"
import { MetalForgeSweep } from "@/components/dashboard/MetalForgeSweep"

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
  const [counts, setCounts] = useState({ tools: 0, sections: 0 })
  const [statsRow, setStatsRow] = useState<HTMLDListElement | null>(null)

  useEffect(() => {
    if (!statsRow) return
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setCounts({ tools: tools.length, sections: sectionsWithTools.length })
        return
      }
      const start = performance.now()
      const animate = (now: number) => {
        const progress = Math.min(1, (now - start) / 1100)
        const eased = 1 - (1 - progress) ** 3
        setCounts({ tools: Math.round(tools.length * eased), sections: Math.round(sectionsWithTools.length * eased) })
        if (progress < 1) frame = requestAnimationFrame(animate)
      }
      frame = requestAnimationFrame(animate)
    }, { threshold: 0.25 })
    observer.observe(statsRow)
    return () => {
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [statsRow])

  const greetingKey = getGreetingKey()

  const stats = [
    {
      value: localizeNumber(counts.tools, language),
      numeric: true,
      label: t("dashboard.stats.tools"),
    },
    {
      value: localizeNumber(counts.sections, language),
      numeric: true,
      label: t("dashboard.stats.sections"),
    },
    {
      value: t("dashboard.stats.localValue"),
      label: t("dashboard.stats.local"),
      numeric: false,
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

      <dl ref={setStatsRow} className="relative isolate grid grid-cols-1 divide-y divide-border/60 overflow-hidden px-5 py-3 sm:grid-cols-3 sm:divide-y-0 sm:divide-x sm:px-8 sm:py-4">
        <MetalForgeSweep />
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="relative z-10 flex min-w-0 items-center justify-between gap-4 py-3 first:pt-2 last:pb-2 sm:flex-col sm:items-start sm:justify-center sm:px-6 sm:py-2 sm:first:pl-0 sm:last:pr-0"
          >
            <dt className="text-sm font-medium text-white/75">{stat.label}</dt>
            <dd className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {stat.value}
            </dd>
          </div>
        ))}
        <a href="https://metalforge.xyz" target="_blank" rel="noreferrer" className="absolute right-2 bottom-1 z-20 text-[9px] text-white/70 hover:text-white">Made with MetalForge</a>
      </dl>
    </section>
  )
}

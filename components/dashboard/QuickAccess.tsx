"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool, quickAccessToolIds } from "@/data/tools"


export function QuickAccess() {
  const { t, language } = useTranslations()
  const quickTools = quickAccessToolIds.map((id) => getTool(id))

  return (
    <section aria-labelledby="quick-heading" className="flex flex-col gap-4">
      <div>
        <h2 id="quick-heading" className="text-lg font-semibold">
          {t("dashboard.quickTitle")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("dashboard.quickSubtitle")}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickTools.map((tool) => {
          const Icon = tool.icon
          return (
            <Link
              key={tool.id}
              href={tool.href}
              className="group flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3.5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span
                aria-hidden
                className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
              >
                <Icon className="size-4.5" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium">
                {tool.name[language]}
              </span>
              <ArrowRight
                className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                aria-hidden
              />
            </Link>
          )
        })}
      </div>
    </section>
  )
}

"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { History } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import { findTool } from "@/data/tools"
import { readRecentTools, subscribePreferences } from "@/lib/storage"

const EMPTY_RECENT: string[] = []

export function RecentTools() {
  const { t, language } = useTranslations()
  const recentIds = useSyncExternalStore(
    subscribePreferences,
    readRecentTools,
    () => EMPTY_RECENT
  )

  const recentTools = recentIds
    .map(findTool)
    .filter((tool) => tool !== undefined)
  if (recentTools.length === 0) return null

  return (
    <section aria-labelledby="recent-heading" className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <History className="size-4.5 text-muted-foreground" aria-hidden />
        <h2 id="recent-heading" className="text-lg font-semibold">
          {t("dashboard.recentTitle")}
        </h2>
      </div>
      <div className="flex flex-wrap gap-3">
        {recentTools.map((tool) => {
          const Icon = tool.icon
          return (
            <Link
              key={tool.id}
              href={tool.href}
              className="group flex items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-2.5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span
                aria-hidden
                className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
              >
                <Icon className="size-4" />
              </span>
              <span className="text-sm font-medium">{tool.name[language]}</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

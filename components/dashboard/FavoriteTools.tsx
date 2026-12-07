"use client"

import Link from "next/link"
import { Star } from "lucide-react"
import { useSyncExternalStore } from "react"
import { useTranslations } from "@/contexts/PreferencesContext"
import { findTool } from "@/data/tools"
import { readFavoriteTools, subscribePreferences } from "@/lib/storage"

const empty: string[] = []

export function FavoriteTools() {
  const { t, language } = useTranslations()
  const favoriteIds = useSyncExternalStore(
    subscribePreferences,
    readFavoriteTools,
    () => empty
  )
  const favoriteTools = favoriteIds
    .map(findTool)
    .filter((tool) => tool !== undefined)

  return (
    <section
      aria-labelledby="favorite-heading"
      className="flex min-w-0 flex-col gap-4"
    >
      <h2
        id="favorite-heading"
        className="flex items-center gap-2 text-lg font-semibold"
      >
        <Star className="size-4.5 text-muted-foreground" aria-hidden />
        {t("dashboard.favoritesTitle")}
      </h2>
      {!favoriteTools.length ? (
        <p className="text-sm text-muted-foreground">
          {t("dashboard.favoritesEmpty")}
        </p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {favoriteTools.map((tool) => {
            const Icon = tool.icon
            return (
              <Link
                key={tool.id}
                href={tool.href}
                className="group flex items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-2.5 shadow-[var(--shadow-card)] hover:border-primary/40"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="text-sm font-medium">
                  {tool.name[language]}
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}

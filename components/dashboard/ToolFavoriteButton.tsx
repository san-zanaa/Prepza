"use client"

import { useSyncExternalStore } from "react"
import { Star } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import {
  readFavoriteTools,
  subscribePreferences,
  toggleFavoriteTool,
} from "@/lib/storage"
import type { Tool } from "@/types"

export function ToolFavoriteButton({
  tool,
  className = "",
}: {
  tool: Tool
  className?: string
}) {
  const { t, language } = useTranslations()
  const favorite = useSyncExternalStore(
    subscribePreferences,
    () => readFavoriteTools().includes(tool.id),
    () => false
  )
  const label = t("dashboard.favoriteToggle").replace(
    "{tool}",
    tool.name[language]
  )

  return (
    <Button
      type="button"
      size="icon"
      variant="outline"
      className={`border-border/80 bg-surface/90 text-brand shadow-sm backdrop-blur-md hover:border-primary/50 hover:bg-accent/70 ${className}`}
      aria-label={label}
      title={label}
      aria-pressed={favorite}
      onClick={() => toggleFavoriteTool(tool.id)}
    >
      <Star aria-hidden className={favorite ? "fill-current" : undefined} />
    </Button>
  )
}

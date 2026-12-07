import Link from "next/link"
import { ArrowRight, Check, Construction, Star } from "lucide-react"
import { useSyncExternalStore } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { isToolAvailable } from "@/data/tools"
import {
  readFavoriteTools,
  subscribePreferences,
  toggleFavoriteTool,
} from "@/lib/storage"
import type { Tool } from "@/types"

type ToolCardProps = {
  tool: Tool
  headingLevel?: 3 | 4
}

export function ToolCard({ tool, headingLevel = 3 }: ToolCardProps) {
  const { t, language } = useTranslations()
  const Heading = headingLevel === 4 ? "h4" : "h3"
  const Icon = tool.icon
  const available = isToolAvailable(tool)
  const favorite = useSyncExternalStore(
    subscribePreferences,
    () => readFavoriteTools().includes(tool.id),
    () => false
  )

  return (
    <div className="relative">
      <Link
        href={tool.href}
        className="group flex h-full flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <div className="flex items-start justify-between gap-3">
          <span
            aria-hidden
            className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
          >
            <Icon className="size-5" />
          </span>
          <Badge className="me-8 gap-1.5">
            {available ? (
              <Check className="size-3" aria-hidden />
            ) : (
              <Construction className="size-3" aria-hidden />
            )}
            {available ? t("common.ready") : t("common.comingSoon")}
          </Badge>
        </div>

        <div className="min-w-0">
          <Heading className="text-base leading-snug font-semibold tracking-tight">
            {tool.name[language]}
          </Heading>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {tool.description[language]}
          </p>
        </div>

        <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-brand">
          {t("tool.openTool")}
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </span>
      </Link>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="absolute end-3 top-3 text-brand"
        aria-label={t("dashboard.favoriteToggle").replace(
          "{tool}",
          tool.name[language]
        )}
        aria-pressed={favorite}
        onClick={() => toggleFavoriteTool(tool.id)}
      >
        <Star aria-hidden className={favorite ? "fill-current" : undefined} />
      </Button>
    </div>
  )
}

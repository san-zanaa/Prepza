import Link from "next/link"
import { ArrowRight, Check, Construction } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { useTranslations } from "@/contexts/PreferencesContext"
import { isToolAvailable } from "@/data/tools"
import type { Tool } from "@/types"

type ToolCardProps = {
  tool: Tool
}

export function ToolCard({ tool }: ToolCardProps) {
  const { t, language } = useTranslations()
  const Icon = tool.icon
  const available = isToolAvailable(tool)

  return (
    <Link
      href={tool.href}
      className="group flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden
          className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
        >
          <Icon className="size-5" />
        </span>
        <Badge className="gap-1.5">
          {available ? (
            <Check className="size-3" aria-hidden />
          ) : (
            <Construction className="size-3" aria-hidden />
          )}
          {available ? t("common.ready") : t("common.comingSoon")}
        </Badge>
      </div>

      <div className="min-w-0">
        <h3 className="text-base leading-snug font-semibold tracking-tight">
          {tool.name[language]}
        </h3>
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
  )
}

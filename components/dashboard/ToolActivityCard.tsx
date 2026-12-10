import Link from "next/link"
import { ArrowUpRight, type LucideIcon } from "lucide-react"
import { useSyncExternalStore } from "react"

import { useTranslations } from "@/contexts/PreferencesContext"
import { findTool } from "@/data/tools"
import type { TranslationKey } from "@/data/translations"
import { subscribePreferences } from "@/lib/storage"

const emptyToolIds: string[] = []
const getServerToolIds = () => emptyToolIds

type ToolActivityCardProps = {
  headingId: string
  icon: LucideIcon
  titleKey: TranslationKey
  emptyKey: TranslationKey
  readToolIds: () => string[]
}

export function ToolActivityCard({
  headingId,
  icon: HeadingIcon,
  titleKey,
  emptyKey,
  readToolIds,
}: ToolActivityCardProps) {
  const { t, language } = useTranslations()
  const toolIds = useSyncExternalStore(
    subscribePreferences,
    readToolIds,
    getServerToolIds
  )
  const tools = toolIds.map(findTool).filter((tool) => tool !== undefined)

  return (
    <section
      aria-labelledby={headingId}
      className="pond-card @container min-w-0 rounded-2xl p-4 text-card-foreground sm:p-5"
    >
      <div className="flex items-center gap-3 border-b border-border pb-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <HeadingIcon className="size-5" aria-hidden />
        </span>
        <h2 id={headingId} className="display-type text-lg font-semibold">
          {t(titleKey)}
        </h2>
      </div>

      {tools.length ? (
        <ul className="mt-4 grid gap-2 @sm:grid-cols-2">
          {tools.map((tool) => {
            const Icon = tool.icon
            return (
              <li key={tool.id} className="min-w-0">
                <Link
                  href={tool.href}
                  className="group flex h-full min-h-12 items-center gap-2.5 rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium transition-colors hover:border-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Icon className="size-4 shrink-0 text-brand" aria-hidden />
                  <span className="min-w-0 flex-1 wrap-break-word">
                    {tool.name[language]}
                  </span>
                  <ArrowUpRight
                    className="size-3.5 shrink-0 text-muted-foreground group-hover:text-brand"
                    aria-hidden
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-border px-3 py-3 text-sm leading-relaxed text-muted-foreground">
          {t(emptyKey)}
        </p>
      )}
    </section>
  )
}

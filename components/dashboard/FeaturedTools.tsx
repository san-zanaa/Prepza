"use client"

import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import { sections } from "@/data/sections"
import { findTool, isToolAvailable } from "@/data/tools"

/**
 * Popular tools floating above the pond. Only real, available tools/routes.
 */
const POPULAR_TOOL_IDS = [
  "photo-maker",
  "cv-builder",
  "merge-pdf",
  "compress-pdf",
  "gpa-calculator",
  "typing-speed-test",
  "age-calculator",
  "cover-page",
] as const

function getCategoryLabel(toolId: string) {
  const section = sections.find((s) => (s.toolIds as readonly string[]).includes(toolId))
  return section?.label.en ?? ""
}

export function FeaturedTools() {
  const { t, language } = useTranslations()

  const featuredTools = POPULAR_TOOL_IDS
    .map(findTool)
    .filter((tool): tool is NonNullable<typeof tool> => tool !== undefined)
    .filter(isToolAvailable)

  if (featuredTools.length === 0) return null

  return (
    <section aria-labelledby="featured-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
            {t("featured.label")}
          </p>
          <h2
            id="featured-heading"
            className="display-type mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            {t("featured.title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t("featured.subtitle")}
          </p>
        </div>
        <Link
          href="/tools"
          className="group inline-flex items-center gap-2 self-start rounded-full border border-primary/25 bg-white/35 px-4 py-2 text-sm font-medium text-brand backdrop-blur-[2px] transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary dark:bg-white/5"
        >
          {t("featured.viewAll")}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>

      <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {featuredTools.map((tool, index) => {
          const Icon = tool.icon
          const category = getCategoryLabel(tool.id)
          return (
            <Link
              key={tool.id}
              href={tool.href}
              className={`pond-card pond-card-interactive pond-float-soft group relative flex h-full min-h-60 flex-col overflow-hidden p-5 sm:p-6 pond-float-delay-${(index % 5) + 1}`}
            >
              <span aria-hidden className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full bg-primary/12 blur-2xl transition-transform duration-500 group-hover:scale-150" />
              <div className="relative flex items-start justify-between gap-3">
                <span
                  aria-hidden
                  className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-brand shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:rotate-3 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-lg"
                >
                  <Icon className="size-5" />
                </span>
                {category ? (
                  <span className="line-clamp-1 rounded-full border border-border/80 bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground backdrop-blur-sm">
                    {category}
                  </span>
                ) : null}
              </div>

              <h3 className="relative mt-5 min-h-12 text-lg leading-snug font-semibold text-foreground sm:text-xl">
                {tool.name[language]}
              </h3>
              <p className="relative mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {tool.description[language]}
              </p>

              <span className="relative mt-5 inline-flex items-center gap-2 self-start text-sm font-semibold text-brand">
                {t("featured.cta")}
                <span
                  aria-hidden
                  className="flex size-7 items-center justify-center rounded-full border border-primary/20 bg-primary/10 transition-all duration-300 group-hover:translate-x-1 group-hover:border-primary/35 group-hover:bg-primary group-hover:text-primary-foreground"
                >
                  <ArrowUpRight className="size-3.5" />
                </span>
              </span>
            </Link>
          )
        })}
      </div>

      <div className="flex justify-center pt-2">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[0_10px_24px_rgba(63,122,83,0.22)] transition-all hover:-translate-y-0.5 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-primary"
        >
          {t("featured.browseAll")}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  )
}

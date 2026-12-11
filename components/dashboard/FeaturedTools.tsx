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

const CARD_ACCENTS = [
  "#536fd1",
  "#16858b",
  "#7658b5",
  "#3178ad",
  "#38875b",
  "#5366b5",
  "#16869b",
  "#71843b",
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
      </div>

      <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {featuredTools.map((tool, index) => {
          const Icon = tool.icon
          const category = getCategoryLabel(tool.id)
          const accent = CARD_ACCENTS[index % CARD_ACCENTS.length]
          return (
            <Link
              key={tool.id}
              href={tool.href}
              className="pond-card pond-card-interactive group relative flex h-full min-h-48 min-w-0 flex-col overflow-hidden rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(18,52,40,0.2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:min-h-52 sm:p-5"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  backgroundImage: `radial-gradient(ellipse at 100% 0%, color-mix(in srgb, ${accent} 18%, transparent), transparent 58%)`,
                }}
              />
              <span
                aria-hidden="true"
                className="popular-card-splash pointer-events-none absolute inset-0 z-0 opacity-0"
                style={{
                  backgroundImage: `linear-gradient(112deg, transparent 38%, color-mix(in srgb, ${accent} 18%, transparent) 50%, transparent 62%)`,
                }}
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 400 14"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-x-0 top-0 z-0 h-4 w-full opacity-60 transition-opacity duration-300 group-hover:opacity-90"
              >
                <defs>
                  <linearGradient
                    id={`popular-tool-accent-${tool.id}`}
                    x1="0"
                    x2="1"
                  >
                    <stop offset="0%" stopColor={accent} stopOpacity="0" />
                    <stop offset="28%" stopColor={accent} stopOpacity="0.48" />
                    <stop offset="68%" stopColor={accent} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={accent} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 0h400v3c-48 4-69 1-105 3-52 3-73 7-123 4C112 8 65 5 0 12V0Z"
                  fill={`url(#popular-tool-accent-${tool.id})`}
                />
              </svg>
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl border shadow-sm transition duration-300 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:rotate-3 motion-safe:group-hover:scale-105"
                  style={{
                    color: accent,
                    borderColor: `color-mix(in srgb, ${accent} 24%, transparent)`,
                    backgroundColor: `color-mix(in srgb, ${accent} 12%, transparent)`,
                  }}
                >
                  <Icon className="size-[1.15rem]" />
                </span>
                {category ? (
                  <span className="line-clamp-1 rounded-full border border-border/80 bg-background/55 px-2.5 py-1 text-[10px] font-medium text-muted-foreground backdrop-blur-sm">
                    {category}
                  </span>
                ) : null}
              </div>

              <h3 className="relative z-10 mt-3 min-w-0 break-words text-base leading-snug font-semibold tracking-tight text-foreground sm:text-lg">
                {tool.name[language]}
              </h3>
              <p className="relative z-10 mt-1.5 min-w-0 flex-1 break-words text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {tool.description[language]}
              </p>

              <span className="relative z-10 mt-3 inline-flex w-full items-center justify-between border-t border-border/60 pt-3 text-xs font-semibold text-brand sm:text-sm">
                {t("featured.cta")}
                <span
                  aria-hidden
                  className="flex size-6 items-center justify-center rounded-full border border-border/70 bg-background/60 transition duration-300 motion-safe:group-hover:translate-x-0.5"
                  style={{ color: accent }}
                >
                  <ArrowUpRight className="size-3" />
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

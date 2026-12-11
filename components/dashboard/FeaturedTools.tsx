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

const CARD_PALETTES = [
  { from: "#eef0ff", to: "#c7d7ff", wave: "#8498ed", accent: "#394c9a" },
  { from: "#e7f8f7", to: "#b8e9e6", wave: "#67c9c7", accent: "#176b70" },
  { from: "#f1edff", to: "#d9ceff", wave: "#a18aeb", accent: "#5b4298" },
  { from: "#eaf4ff", to: "#c5e0fb", wave: "#83b8ed", accent: "#315f91" },
  { from: "#eaf8ef", to: "#c5ead4", wave: "#79c69b", accent: "#286843" },
  { from: "#edf1ff", to: "#cbd2fb", wave: "#8a9be8", accent: "#3e4e91" },
  { from: "#e7f7fb", to: "#bde7f0", wave: "#6bc5d5", accent: "#1c6676" },
  { from: "#eff7e9", to: "#d5e9bd", wave: "#a5ca78", accent: "#4d6c31" },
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

      <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {featuredTools.map((tool, index) => {
          const Icon = tool.icon
          const category = getCategoryLabel(tool.id)
          const palette = CARD_PALETTES[index % CARD_PALETTES.length]
          return (
            <Link
              key={tool.id}
              href={tool.href}
              className={`pond-float-soft group relative flex h-full min-h-64 flex-col items-center overflow-hidden rounded-[1.5rem] border border-white/55 p-5 text-center shadow-[0_12px_30px_rgba(38,67,110,0.12)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(38,67,110,0.2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:p-6 pond-float-delay-${(index % 5) + 1}`}
              style={{ backgroundImage: `linear-gradient(145deg, ${palette.from}, ${palette.to})` }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 400 260"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 size-full transition-transform duration-500 group-hover:scale-105"
              >
                <path
                  d="M0 0h400v50c-54 42-92 48-147 43-64-6-93-38-151-9C59 102 26 133 0 149V0Z"
                  fill={palette.wave}
                  opacity=".2"
                />
                <path
                  d="M0 154c53-35 91-39 145-22 53 17 90 35 142 5 44-25 73-45 113-51v174H0V154Z"
                  fill={palette.wave}
                  opacity=".25"
                />
              </svg>
              {category ? (
                <span className="relative self-end rounded-full border border-white/65 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-slate-700 backdrop-blur-sm">
                  {category}
                </span>
              ) : (
                <span className="h-7" aria-hidden="true" />
              )}

              <span
                aria-hidden="true"
                className="relative mt-1 flex size-[4.5rem] shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/75 text-slate-800 shadow-[0_5px_18px_rgba(41,62,110,0.12)] backdrop-blur-sm transition-transform duration-300 group-hover:scale-105"
                style={{ color: palette.accent }}
              >
                <Icon className="size-7" />
              </span>

              <h3 className="relative mt-4 min-h-12 text-lg leading-snug font-semibold text-slate-900 sm:text-xl">
                {tool.name[language]}
              </h3>
              <p className="relative mt-2 flex-1 text-sm leading-relaxed text-slate-700">
                {tool.description[language]}
              </p>

              <span className="relative mt-5 inline-flex items-center gap-2 text-sm font-semibold" style={{ color: palette.accent }}>
                {t("featured.cta")}
                <span
                  aria-hidden
                  className="flex size-7 items-center justify-center rounded-full border border-white/70 bg-white/65 transition-all duration-300 group-hover:translate-x-1 group-hover:bg-white"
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

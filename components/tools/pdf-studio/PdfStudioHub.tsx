"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { ToolCard } from "@/components/dashboard/ToolCard"
import { usePreferences } from "@/contexts/PreferencesContext"
import { sectionsWithTools } from "@/data/sections"
import { getTool } from "@/data/tools"

const pdfTools =
  sectionsWithTools
    .find((section) => section.id === "pdf")
    ?.tools.filter((tool) => tool.id !== "pdf-studio") ?? []

export function PdfStudioHub() {
  const { t, language, formatToolCount } = usePreferences()
  const studio = getTool("pdf-studio")
  const Icon = studio.icon

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/tools"
        className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-border/70 bg-background/55 px-4 text-sm font-medium text-foreground backdrop-blur-sm transition hover:border-primary/40 hover:bg-background/75 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t("common.backToDashboard")}
      </Link>

      <section aria-labelledby="pdf-studio-heading" className="flex flex-col gap-5 sm:gap-6">
        <header className="pond-card relative flex flex-col gap-4 overflow-hidden rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-24 size-64 rounded-full bg-primary/15 blur-3xl"
          />
          <div className="relative flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/15 text-brand shadow-sm sm:size-14">
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
                {t("nav.categories")}
              </p>
              <h1 id="pdf-studio-heading" className="display-type mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {studio.name[language]}
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {studio.description[language]}
              </p>
            </div>
          </div>
          <p className="relative w-fit rounded-full border border-border/70 bg-background/65 px-4 py-2 text-sm font-medium text-foreground backdrop-blur-sm sm:shrink-0">
            {formatToolCount(pdfTools.length)}
          </p>
        </header>

        <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {pdfTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} headingLevel={3} />
          ))}
        </div>
      </section>
    </div>
  )
}

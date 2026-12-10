"use client"

import Link from "next/link"

import { ToolCard } from "@/components/dashboard/ToolCard"
import { usePreferences } from "@/contexts/PreferencesContext"
import { sectionsWithTools, type SectionId } from "@/data/sections"
import { cn } from "@/lib/utils"

type Filter = SectionId | "all"

function sectionHref(filter: Filter): string {
  return filter === "all"
    ? "/tools"
    : `/tools?category=${filter}`
}

export function SectionShortcuts({ filter }: { filter: Filter }) {
  const { t, language, formatToolCount } = usePreferences()
  return (
    <section
      aria-labelledby="sections-heading"
      className="flex flex-col gap-4"
    >
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
          {t("nav.categories")}
        </p>
        <h2 id="sections-heading" className="display-type mt-1 text-2xl font-semibold tracking-tight text-foreground">
          {t("dashboard.sectionsTitle")}
        </h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sectionsWithTools.map((section) => {
          const Icon = section.icon
          const active = filter === section.id

          return (
            <Link
              key={section.id}
              href={sectionHref(active ? "all" : section.id)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "pond-card pond-card-interactive pond-float-soft flex flex-col gap-2.5 p-4 text-left",
                active && "border-primary bg-accent/60"
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-10 items-center justify-center rounded-lg transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-accent text-accent-foreground"
                )}
              >
                <Icon className="size-5" />
              </span>
              <span className="font-semibold">{section.label[language]}</span>
              <span className="text-sm leading-relaxed text-muted-foreground">
                {section.description[language]}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {formatToolCount(section.tools.length)}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export function ToolsSection({ filter }: { filter: Filter }) {
  const { t, language, formatToolCount } = usePreferences()
  const visibleSections =
    filter === "all"
      ? sectionsWithTools
      : sectionsWithTools.filter((section) => section.id === filter)
  const toolCount = visibleSections.reduce((total, section) => total + section.tools.length, 0)
  return (
    <section
      aria-labelledby="all-tools-heading"
      className="flex flex-col gap-6"
    >
      <div className="pond-card flex flex-col gap-5 p-5 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
              {t("dashboard.allToolsTitle")}
            </p>
            <h2 id="all-tools-heading" className="display-type mt-1 text-2xl font-semibold tracking-tight text-foreground">
              {t("dashboard.allToolsSubtitle")}
            </h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {formatToolCount(toolCount)}
          </p>
        </div>

        <div
          role="group"
          aria-label={t("dashboard.allToolsTitle")}
          className="flex flex-wrap gap-2"
        >
          <FilterChip active={filter === "all"} href={sectionHref("all")}>
            {t("dashboard.filterAll")}
          </FilterChip>
          {sectionsWithTools.map((section) => (
            <FilterChip
              key={section.id}
              active={filter === section.id}
              href={sectionHref(section.id)}
            >
              {section.label[language]}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        {visibleSections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={`tools-section-${section.id}`}
            className="space-y-4"
          >
          <h3 id={`tools-section-${section.id}`} className="display-type text-base font-semibold">
            {section.label[language]}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {section.tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} headingLevel={4} />
            ))}
          </div>
        </section>
        ))}
      </div>
    </section>
  )
}

type FilterChipProps = {
  children: React.ReactNode
  active: boolean
  href: string
}

function FilterChip({ children, active, href }: FilterChipProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn(
        "rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-200",
        "focus-visible:outline-2 focus-visible:outline-primary",
        active
          ? "border-primary/50 bg-primary text-primary-foreground shadow-[0_6px_18px_rgba(63,122,83,0.22)]"
          : "border-border/80 bg-white/45 text-muted-foreground backdrop-blur-[2px] hover:border-primary/35 hover:bg-white/70 hover:text-foreground dark:bg-white/5 dark:hover:bg-white/10"
      )}
    >
      {children}
    </Link>
  )
}

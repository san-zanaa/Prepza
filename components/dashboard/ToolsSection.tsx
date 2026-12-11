"use client"

import Link from "next/link"
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react"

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
  const activeIndex = Math.max(
    0,
    sectionsWithTools.findIndex((section) => section.id === filter)
  )
  const activeSection = sectionsWithTools[activeIndex]
  const previousSection =
    sectionsWithTools[(activeIndex - 1 + sectionsWithTools.length) % sectionsWithTools.length]
  const nextSection = sectionsWithTools[(activeIndex + 1) % sectionsWithTools.length]

  if (!activeSection) return null
  const ActiveIcon = activeSection.icon

  return (
    <section
      aria-labelledby="all-tools-heading"
      className="flex flex-col gap-5 sm:gap-6"
    >
      <div className="pond-card relative overflow-hidden rounded-3xl p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-primary/15 blur-3xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/12 text-brand shadow-sm sm:size-14">
              <ActiveIcon className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
                {t("dashboard.allToolsTitle")}
              </p>
              <h2 id="all-tools-heading" className="display-type mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {activeSection.label[language]}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {activeSection.description[language]}
              </p>
            </div>
          </div>
          <p className="relative rounded-full border border-border/70 bg-background/65 px-4 py-2 text-sm font-medium text-foreground backdrop-blur-sm sm:shrink-0">
            {formatToolCount(activeSection.tools.length)}
          </p>
        </div>

        <div
          role="group"
          aria-label={t("nav.categories")}
          className="relative @container mt-6 border-t border-border/60 pt-5"
        >
          <ul className="grid auto-rows-fr grid-cols-2 gap-2 @min-[45rem]:grid-cols-5">
            {sectionsWithTools.map((section) => (
              <li key={section.id} className="min-w-0">
                <CategoryLink
                  active={activeSection.id === section.id}
                  href={sectionHref(section.id)}
                  icon={section.icon}
                >
                  {section.label[language]}
                </CategoryLink>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section
        key={activeSection.id}
        aria-labelledby="all-tools-heading"
        className="tools-category-page space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {activeSection.tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} headingLevel={3} />
          ))}
        </div>
        <nav aria-label={t("nav.categories")} className="flex items-center justify-between border-t border-border/60 pt-4">
          <Link
            href={sectionHref(previousSection.id)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border/80 bg-background/55 px-4 text-sm font-medium text-foreground transition hover:-translate-x-0.5 hover:border-primary/40 hover:bg-background/80 focus-visible:outline-2 focus-visible:outline-primary"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            {t("cv.previousPage")}
          </Link>
          <span className="text-xs font-medium text-muted-foreground">
            {t("cv.page").replace("{current}", String(activeIndex + 1)).replace("{total}", String(sectionsWithTools.length))}
          </span>
          <Link
            href={sectionHref(nextSection.id)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/30 bg-primary/15 px-4 text-sm font-semibold text-brand transition hover:translate-x-0.5 hover:border-primary/50 hover:bg-primary/25 focus-visible:outline-2 focus-visible:outline-primary"
          >
            {t("cv.nextPage")}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </nav>
      </section>
    </section>
  )
}

type CategoryLinkProps = {
  children: React.ReactNode
  active: boolean
  href: string
  icon: LucideIcon
}

function CategoryLink({ children, active, href, icon: Icon }: CategoryLinkProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex h-full min-h-12 flex-col items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-center text-sm leading-snug font-medium transition-colors",
        "@min-[24rem]:flex-row @min-[24rem]:justify-start @min-[24rem]:gap-2 @min-[24rem]:text-left",
        "focus-visible:outline-2 focus-visible:outline-primary",
        active
          ? "border-primary bg-primary font-semibold text-primary-foreground shadow-sm"
          : "border-border bg-background/50 text-foreground hover:border-primary/60 hover:bg-background"
      )}
    >
      <Icon className="size-4 shrink-0 opacity-80" aria-hidden="true" />
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </Link>
  )
}

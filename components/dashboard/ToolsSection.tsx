"use client"

import Link from "next/link"

import { ToolCard } from "@/components/dashboard/ToolCard"
import { usePreferences } from "@/contexts/PreferencesContext"
import { toolCategories, tools } from "@/data/tools"
import type { ToolCategoryId } from "@/types"
import { cn } from "@/lib/utils"

type Filter = ToolCategoryId | "all"

function categoryHref(filter: Filter): string {
  return filter === "all"
    ? "/#all-tools-heading"
    : `/?category=${filter}#all-tools-heading`
}

export function CategoryShortcuts({ filter }: { filter: Filter }) {
  const { t, language, formatToolCount } = usePreferences()
  return (
    <section
      aria-labelledby="categories-heading"
      className="flex flex-col gap-4"
    >
      <h2 id="categories-heading" className="text-lg font-semibold">
        {t("dashboard.categoriesTitle")}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {toolCategories.map((category) => {
          const Icon = category.icon
          const active = filter === category.id
          const count = tools.filter(
            (tool) => tool.category === category.id
          ).length

          return (
            <Link
              key={category.id}
              href={categoryHref(active ? "all" : category.id)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "flex flex-col gap-2.5 rounded-xl border p-4 text-left transition-all",
                "focus-visible:outline-2 focus-visible:outline-primary",
                active
                  ? "border-primary bg-accent/60"
                  : "border-border bg-surface hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-card)]"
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
              <span className="font-semibold">{category.label[language]}</span>
              <span className="text-sm leading-relaxed text-muted-foreground">
                {category.description[language]}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {formatToolCount(count)}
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
  const visibleTools =
    filter === "all" ? tools : tools.filter((tool) => tool.category === filter)
  return (
    <section
      aria-labelledby="all-tools-heading"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="all-tools-heading" className="text-lg font-semibold">
            {t("dashboard.allToolsTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("dashboard.allToolsSubtitle")}
          </p>
        </div>

        <div
          role="group"
          aria-label={t("dashboard.allToolsTitle")}
          className="flex flex-wrap gap-1.5"
        >
          <FilterChip active={filter === "all"} href={categoryHref("all")}>
            {t("dashboard.filterAll")}
          </FilterChip>
          {toolCategories.map((category) => (
            <FilterChip
              key={category.id}
              active={filter === category.id}
              href={categoryHref(category.id)}
            >
              {category.label[language]}
            </FilterChip>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {formatToolCount(visibleTools.length)}
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleTools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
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
        "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-primary",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-surface text-muted-foreground hover:border-primary/40 hover:text-foreground"
      )}
    >
      {children}
    </Link>
  )
}

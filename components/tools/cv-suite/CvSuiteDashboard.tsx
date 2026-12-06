"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import {
  categoryIcons,
  categoryLabelKeys,
  suiteCategories,
  suiteTools,
  type SuiteCategoryId,
} from "@/components/tools/cv-suite/registry"

function ToolCard({
  href,
  icon: Icon,
  name,
  description,
  openLabel,
}: {
  href: string
  icon: typeof ArrowRight
  name: string
  description: string
  openLabel: string
}) {
  return (
    <Link
      href={href}
      className="group flex h-full min-w-0 flex-col gap-3 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span
        aria-hidden
        className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-base leading-snug font-semibold tracking-tight">
          {name}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
          {description}
        </span>
      </span>
      <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-brand">
        {openLabel}
        <ArrowRight
          className="size-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </span>
    </Link>
  )
}

/**
 * Landing page for the CV & Resume Tools suite: three calm categories with one
 * card per tool. No fake statistics — just direct entry points.
 */
export function CvSuiteDashboard() {
  const { t } = useTranslations()
  return (
    <div className="flex min-w-0 flex-col gap-8">
      <header className="flex max-w-3xl flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("suite.title")}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t("suite.intro")}
        </p>
      </header>

      {suiteCategories.map((category) => (
        <section
          key={category}
          aria-labelledby={`suite-category-${category}`}
          className="flex min-w-0 flex-col gap-3"
        >
          <SuiteCategoryHeading category={category} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {suiteTools
              .filter((tool) => tool.category === category)
              .map((tool) => (
                <SuiteToolCard key={tool.id} id={tool.id} />
              ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function SuiteCategoryHeading({ category }: { category: SuiteCategoryId }) {
  const { t } = useTranslations()
  const Icon = categoryIcons[category]
  return (
    <h2
      id={`suite-category-${category}`}
      className="flex items-center gap-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase"
    >
      <Icon className="size-4" aria-hidden />
      {t(categoryLabelKeys[category])}
    </h2>
  )
}

function SuiteToolCard({ id }: { id: (typeof suiteTools)[number]["id"] }) {
  const { t } = useTranslations()
  const tool = suiteTools.find((candidate) => candidate.id === id)
  if (!tool) return null
  return (
    <ToolCard
      href={tool.href}
      icon={tool.icon}
      name={t(tool.nameKey)}
      description={t(tool.descKey)}
      openLabel={t("suite.open")}
    />
  )
}

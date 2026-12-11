"use client"

import Link from "next/link"
import { ArrowLeft, Check, Construction } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"

type ToolPlaceholderProps = {
  toolId: string
}


export function ToolPlaceholder({ toolId }: ToolPlaceholderProps) {
  const { t, language } = useTranslations()
  const tool = getTool(toolId)
  const Icon = tool.icon

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Link
        href="/tools"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-primary"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t("common.backToDashboard")}
      </Link>

      <header className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-4">
          <span
            aria-hidden
            className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground"
          >
            <Icon className="size-7" />
          </span>
          <Badge className="gap-1.5">
            <Construction className="size-3.5" aria-hidden />
            {t("common.comingSoon")}
          </Badge>
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">
          {tool.name[language]}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {tool.description[language]}
        </p>
      </header>

      <section
        aria-labelledby="under-development-heading"
        className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
      >
        <h2
          id="under-development-heading"
          className="text-base font-semibold tracking-tight"
        >
          {t("tool.underDevelopment")}
        </h2>

        <p className="mt-5 text-sm font-medium tracking-wide text-muted-foreground uppercase">
          {t("tool.plannedFeatures")}
        </p>
        <ul className="mt-3 flex flex-col gap-2.5">
          {tool.plan.map((item, index) => (
            <li
              key={index}
              className="flex items-start gap-3 text-sm leading-relaxed"
            >
              <span
                aria-hidden
                className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15 text-positive"
              >
                <Check className="size-3" />
              </span>
              {item[language]}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

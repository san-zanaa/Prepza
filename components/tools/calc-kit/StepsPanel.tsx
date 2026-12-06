"use client"

import { useId, useState } from "react"
import { ChevronDown, Lightbulb } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { cn } from "@/lib/utils"

export type CalcStep = { id: string; formula: string }

type StepsPanelProps = {
  steps: readonly CalcStep[]
}

/** Collapsible panel of numbered formula cards using the user's own numbers. */
export function StepsPanel({ steps }: StepsPanelProps) {
  const { t, language } = useTranslations()
  const [open, setOpen] = useState(false)
  const panelId = useId()

  if (!steps.length) return null

  return (
    <section className="min-w-0 rounded-xl border border-border bg-surface shadow-[var(--shadow-card)]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between gap-2 rounded-xl px-4 py-3 text-start text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary"
      >
        <span className="flex min-w-0 items-center gap-2">
          <Lightbulb className="size-4 shrink-0 text-brand" aria-hidden />
          {t("calc.howItWorks")}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none",
            open && "rotate-180"
          )}
          aria-hidden
        />
      </button>
      <div
        id={panelId}
        inert={!open}
        aria-hidden={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <ol className="space-y-2 border-t border-border p-4">
            {steps.map((step, index) => (
              <li
                key={step.id}
                className="flex gap-3 rounded-lg border border-border bg-muted/40 p-3"
              >
                <span
                  aria-hidden
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
                >
                  {localizeNumber(index + 1, language)}
                </span>
                <p className="min-w-0 text-sm break-words">
                  <span className="sr-only">
                    {localizeNumber(index + 1, language)}.
                  </span>
                  {step.formula}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

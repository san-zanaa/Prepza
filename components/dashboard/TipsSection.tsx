"use client"

import { Lightbulb } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import type { TranslationKey } from "@/data/translations"

const tipKeys: TranslationKey[] = [
  "dashboard.tip1",
  "dashboard.tip2",
  "dashboard.tip3",
  "dashboard.tip4",
]

export function TipsSection() {
  const { t } = useTranslations()

  return (
    <section aria-labelledby="tips-heading" className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Lightbulb className="size-4.5 text-muted-foreground" aria-hidden />
        <h2 id="tips-heading" className="text-lg font-semibold">
          {t("dashboard.tipsTitle")}
        </h2>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {tipKeys.map((key) => (
          <li
            key={key}
            className="flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3.5 text-sm leading-relaxed text-muted-foreground"
          >
            <span
              aria-hidden
              className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-[0.65rem] font-semibold text-accent-foreground"
            >
              {tipKeys.indexOf(key) + 1}
            </span>
            {t(key)}
          </li>
        ))}
      </ul>
    </section>
  )
}

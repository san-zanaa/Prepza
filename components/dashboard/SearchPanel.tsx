"use client"

import { ToolSearch } from "@/components/dashboard/ToolSearch"
import { useTranslations } from "@/contexts/PreferencesContext"

export function SearchPanel() {
  const { t } = useTranslations()

  return (
    <div className="pond-card pond-float-soft flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
            {t("dashboard.searchLabel")}
          </p>
          <h2 className="display-type mt-1 text-xl font-semibold tracking-tight text-foreground">
            {t("dashboard.searchHeading")}
          </h2>
        </div>
        <ToolSearch className="w-full md:max-w-md" />
      </div>
    </div>
  )
}

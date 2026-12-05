"use client"

import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"

export function useStudyFormat() {
  const { t, language } = useTranslations()
  const formatter = new Intl.DateTimeFormat(
    language === "bn" ? "bn-BD" : "en-GB",
    {
      dateStyle: "medium",
      timeZone: "Asia/Dhaka",
    }
  )
  function duration(seconds: number) {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor(seconds / 60) % 60
    const s = seconds % 60
    const number = (value: number) => localizeNumber(value, language)
    if (h)
      return t("study.durationHours")
        .replace("{hours}", number(h))
        .replace("{minutes}", number(m))
    if (m)
      return t("study.durationMinutes")
        .replace("{minutes}", number(m))
        .replace("{seconds}", number(s))
    return t("study.durationSeconds").replace("{seconds}", number(s))
  }
  function date(iso: string) {
    return formatter.format(new Date(iso))
  }
  return { duration, date }
}

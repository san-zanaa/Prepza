"use client"

import Link from "next/link"
import {
  CalendarDays,
  Flame,
  History,
  LockKeyhole,
  Target,
  Zap,
} from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useTranslations } from "@/contexts/PreferencesContext"
import styles from "./FocusWorkspace.module.css"

const features = [
  { icon: Target, key: "study.goal" },
  { icon: Flame, key: "study.strict.streak" },
  { icon: Zap, key: "study.strict.xp" },
  { icon: CalendarDays, key: "study.calendar" },
  { icon: History, key: "study.history" },
] as const

export function StrictLockCard() {
  const { t } = useTranslations()

  return (
    <Card
      className={`${styles.sideCard} @container min-w-0 space-y-4 rounded-2xl p-4 sm:p-5`}
    >
      <h2 className="flex items-center gap-2.5 text-xl font-semibold">
        <LockKeyhole className="size-5 shrink-0 text-brand" aria-hidden />
        {t("study.strict.unlock")}
      </h2>
      <ul className="grid gap-x-3 gap-y-2.5 text-sm leading-relaxed @min-[13rem]:grid-cols-2">
        {features.map(({ icon: Icon, key }) => (
          <li key={key} className="flex min-w-0 items-start gap-2">
            <Icon className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            <span>{t(key)}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-start gap-2">
        <Link
          href="/sign-in?next=%2Ffocus"
          className={buttonVariants({
            size: "lg",
            className:
              "h-auto min-h-11 rounded-xl px-3 py-1.5 whitespace-normal",
          })}
        >
          {t("study.strict.signIn")}
        </Link>
        <Link
          href="/sign-up?next=%2Ffocus"
          className={buttonVariants({
            variant: "secondary",
            size: "lg",
            className:
              "h-auto min-h-11 rounded-xl bg-background px-3 py-1.5 whitespace-normal",
          })}
        >
          {t("auth.signUp")}
        </Link>
      </div>
    </Card>
  )
}

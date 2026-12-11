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
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { useTranslations } from "@/contexts/PreferencesContext"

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
    <Card className="pond-card h-fit w-full rounded-[1.75rem] border-border/60 bg-background/30 shadow-[var(--shadow-card)] backdrop-blur-xl">
      <CardHeader className="pb-3 sm:p-6">
        <h3 className="flex items-center gap-3 text-lg font-semibold tracking-tight">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-brand">
            <LockKeyhole className="size-4" aria-hidden />
          </span>
          {t("study.strict.unlock")}
        </h3>
      </CardHeader>
      <CardContent className="space-y-4 pt-0 sm:px-6 sm:pb-6">
        <ul className="grid grid-cols-1 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-2">
          {features.map(({ icon: Icon, key }) => (
            <li
              key={key}
              className="flex min-w-0 items-start gap-2.5 rounded-xl px-1 py-1.5"
            >
              <Icon className="mt-0.5 size-[1.125rem] shrink-0 text-brand" aria-hidden />
              <span className="min-w-0 leading-snug">{t(key)}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/sign-in?next=%2Ffocus"
            className={buttonVariants({
              className: "h-11 rounded-xl px-4 whitespace-normal",
            })}
          >
            {t("study.strict.signIn")}
          </Link>
          <Link
            href="/sign-up?next=%2Ffocus"
            className={buttonVariants({
              variant: "outline",
              className: "h-11 rounded-xl px-4",
            })}
          >
            {t("auth.signUp")}
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

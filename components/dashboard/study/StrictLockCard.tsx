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
    <Card className="pond-card h-fit rounded-3xl">
      <CardHeader className="pb-4">
        <h3 className="flex items-center gap-3 font-semibold tracking-tight">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/15 text-brand">
            <LockKeyhole className="size-4" aria-hidden />
          </span>
          {t("study.strict.unlock")}
        </h3>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <ul className="flex flex-col gap-2.5 text-sm">
          {features.map(({ icon: Icon, key }) => (
            <li
              key={key}
              className="flex min-h-11 items-center gap-3 rounded-xl border border-border/60 bg-background/25 px-3 py-2.5"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-brand">
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="leading-snug">{t(key)}</span>
            </li>
          ))}
        </ul>
        <div className="grid gap-2">
          <Link
            href="/sign-in?next=%2Ffocus"
            className={buttonVariants({
              size: "lg",
              className: "h-11 w-full rounded-xl whitespace-normal",
            })}
          >
            {t("study.strict.signIn")}
          </Link>
          <Link
            href="/sign-up?next=%2Ffocus"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "h-11 w-full rounded-xl",
            })}
          >
            {t("auth.signUp")}
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

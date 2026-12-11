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
    <Card className="pond-card rounded-3xl">
      <CardHeader>
        <h3 className="flex items-center gap-2 font-semibold">
          <LockKeyhole className="size-4 text-brand" aria-hidden />
          {t("study.strict.unlock")}
        </h3>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
          {features.map(({ icon: Icon, key }) => (
            <li key={key} className="flex items-start gap-2">
              <Icon className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
              <span>{t(key)}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/sign-in?next=%2Ffocus"
            className={buttonVariants({
              size: "lg",
              className: "h-auto min-h-9 whitespace-normal",
            })}
          >
            {t("study.strict.signIn")}
          </Link>
          <Link
            href="/sign-up?next=%2Ffocus"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            {t("auth.signUp")}
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

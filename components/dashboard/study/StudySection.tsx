"use client"

import { Timer } from "lucide-react"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { SessionUser } from "@/types"
import { usePomodoro } from "@/hooks/usePomodoro"
import { usePomodoroSettings } from "@/hooks/usePomodoroSettings"
import { PomodoroTimer } from "./PomodoroTimer"
import { StrictLockCard } from "./StrictLockCard"
import { StrictStudy } from "./StrictStudy"

export function StudySection({
  user,
}: {
  user: Pick<SessionUser, "id"> | null
}) {
  if (user) return <StrictStudy key={user.id} userId={user.id} />
  return <GuestStudy />
}

function GuestStudy() {
  const { t } = useTranslations()
  const settings = usePomodoroSettings()
  const timer = usePomodoro({ settings: settings.settings })
  return (
    <section
      aria-labelledby="study-heading"
      className="min-w-0 space-y-5 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6"
    >
      <header className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Timer className="size-5" aria-hidden />
        </span>
        <h2
          id="study-heading"
          className="text-xl font-semibold tracking-tight sm:text-2xl"
        >
          {t("nav.focus")}
        </h2>
      </header>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <PomodoroTimer settings={settings} timer={timer} />
        <StrictLockCard />
      </div>
    </section>
  )
}

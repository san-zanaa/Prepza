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
  const { t } = useTranslations()

  return (
    <div className="pond-card mx-auto flex w-full max-w-[84rem] flex-col gap-6 rounded-[2rem] p-5 sm:p-7 lg:p-9">
      <header className="flex items-center gap-4 px-1">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/15 text-brand">
          <Timer className="size-7" aria-hidden="true" />
        </span>
        <h1 id="study-heading" className="display-type text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {t("nav.focus")}
        </h1>
      </header>

      {user ? <StrictStudy key={user.id} userId={user.id} /> : <GuestStudy />}
    </div>
  )
}

function GuestStudy() {
  const settings = usePomodoroSettings()
  const timer = usePomodoro({ settings: settings.settings })
  return (
    <div className="grid min-w-0 items-center gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(22rem,1fr)]">
      <PomodoroTimer settings={settings} timer={timer} />
      <StrictLockCard />
    </div>
  )
}

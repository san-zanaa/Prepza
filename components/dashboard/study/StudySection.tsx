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
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <header className="pond-card relative flex flex-col gap-4 overflow-hidden rounded-3xl p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-primary/15 blur-3xl"
        />
        <span className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/15 text-brand shadow-sm sm:size-16">
          <Timer className="size-7" aria-hidden="true" />
        </span>
        <div className="relative min-w-0">
          <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
            {t("nav.workspace")}
          </p>
          <h1 id="study-heading" className="display-type mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {t("nav.focus")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t(user ? "study.focusSignedSubtitle" : "study.focusSubtitle")}
          </p>
        </div>
      </header>

      {user ? <StrictStudy key={user.id} userId={user.id} /> : <GuestStudy />}
    </div>
  )
}

function GuestStudy() {
  const settings = usePomodoroSettings()
  const timer = usePomodoro({ settings: settings.settings })
  return (
    <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(18rem,1fr)]">
      <PomodoroTimer settings={settings} timer={timer} />
      <StrictLockCard />
    </div>
  )
}

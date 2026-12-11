"use client"

import { Timer } from "lucide-react"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { SessionUser } from "@/types"
import { usePomodoro } from "@/hooks/usePomodoro"
import { usePomodoroSettings } from "@/hooks/usePomodoroSettings"
import styles from "./FocusWorkspace.module.css"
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
      className={`${styles.workspace} min-w-0 rounded-3xl border border-border shadow-[var(--shadow-card)]`}
    >
      <header className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Timer className="size-6" aria-hidden />
        </span>
        <h1
          id="study-heading"
          className="font-sans text-2xl font-semibold tracking-tight sm:text-[1.75rem]"
        >
          {t("nav.focus")}
        </h1>
      </header>
      <div className={styles.columns}>
        <PomodoroTimer settings={settings} timer={timer} />
        <StrictLockCard />
      </div>
    </section>
  )
}

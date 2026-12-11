"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, BookOpenCheck, History, Keyboard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { ToolFavoriteButton } from "@/components/dashboard/ToolFavoriteButton"
import { getTool } from "@/data/tools"
import { TypingSpeedTest } from "./TypingSpeedTest"
import { TypingPractice } from "./TypingPractice"
import { TypingHistory } from "./TypingHistory"

const typingSpeedTool = getTool("typing-speed-test")

export function TypingSpeedPage() {
  const { t } = useTranslations()
  const [section, setSection] = useState<"test" | "practice" | "history">("test")
  const tabs = [
    {
      id: "test",
      icon: Keyboard,
      title: t("productivityExtras.typingTestTab"),
      description: t("productivityExtras.typingTestTabDescription"),
    },
    {
      id: "practice",
      icon: BookOpenCheck,
      title: t("productivityExtras.typingPracticeTab"),
      description: t("productivityExtras.typingPracticeTabDescription"),
    },
    {
      id: "history",
      icon: History,
      title: t("productivityExtras.typingHistoryTab"),
      description: t("productivityExtras.typingHistoryTabDescription"),
    },
  ] as const
  return (
    <div
      className={
        section === "test"
          ? "typing-page-glass relative mx-auto flex min-h-[calc(100svh-1.5rem)] w-full max-w-7xl min-w-0 flex-col gap-4 rounded-3xl border border-white/45 bg-white/20 p-3 shadow-[0_16px_48px_rgba(18,52,38,0.12)] backdrop-blur-md sm:p-5 dark:border-white/15 dark:bg-black/15"
          : "typing-page-glass relative mx-auto grid w-full max-w-7xl min-w-0 gap-5 rounded-3xl border border-white/45 bg-white/20 p-3 shadow-[0_16px_48px_rgba(18,52,38,0.12)] backdrop-blur-md sm:p-5 dark:border-white/15 dark:bg-black/15"
      }
    >
      <ToolFavoriteButton
        tool={typingSpeedTool}
        className="absolute end-3 top-3 z-10 sm:end-5 sm:top-5"
      />
      <h1 className="sr-only">{t("productivityExtras.typing")}</h1>
      <div className="flex flex-col gap-3">
        <Link
          href="/tools"
          className="inline-flex min-h-11 w-fit items-center gap-2.5 rounded-xl border border-primary/35 bg-surface px-3.5 py-2 text-sm font-semibold text-foreground shadow-sm transition hover:border-primary/60 hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-brand">
            <ArrowLeft aria-hidden className="size-4" />
          </span>
          {t("common.backToDashboard")}
        </Link>
        <nav
          aria-label={t("productivityExtras.typing")}
          className="grid grid-cols-3 gap-2 sm:gap-3"
        >
          {tabs.map(({ id, icon: Icon, title, description }) => (
            <Button
              key={id}
              type="button"
              size="lg"
              variant={section === id ? "default" : "outline"}
              aria-current={section === id ? "page" : undefined}
              onClick={() => setSection(id)}
              className={`h-auto min-h-[6.25rem] w-full flex-col items-start justify-start gap-2 rounded-xl px-3 py-3 text-left whitespace-normal transition sm:min-h-[5.25rem] sm:flex-row sm:items-center sm:gap-3 sm:px-4 ${section === id ? "shadow-[0_6px_18px_rgba(63,122,83,0.2)]" : "bg-surface/80 hover:border-primary/45 hover:bg-accent/35"}`}
            >
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${section === id ? "bg-primary-foreground/15" : "bg-primary/12 text-brand"}`}>
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs leading-tight font-semibold sm:text-sm">{title}</span>
                <span className={`mt-1 block text-[10px] leading-snug font-normal sm:text-xs ${section === id ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                  {description}
                </span>
              </span>
            </Button>
          ))}
        </nav>
      </div>
      <div hidden={section !== "test"} className={section === "test" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
        <TypingSpeedTest active={section === "test"} />
      </div>
      {section === "practice" && (
        <div className="mx-auto w-full max-w-6xl">
          <TypingPractice />
        </div>
      )}
      {section === "history" && (
        <div className="mx-auto w-full max-w-6xl">
          <TypingHistory />
        </div>
      )}
    </div>
  )
}

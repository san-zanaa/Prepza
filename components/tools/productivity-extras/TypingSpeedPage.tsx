"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { TypingSpeedTest } from "./TypingSpeedTest"
import { TypingPractice } from "./TypingPractice"
import { TypingHistory } from "./TypingHistory"

export function TypingSpeedPage() {
  const { t, language } = useTranslations()
  const [section, setSection] = useState<"test" | "practice" | "history">("test")
  const labels = language === "bn"
    ? { test: "টাইপিং পরীক্ষা", practice: "অনুশীলন", history: "ইতিহাস" }
    : { test: "Typing test", practice: "Practice", history: "History" }
  return (
    <div
      className={
        section === "test"
          ? "flex h-[calc(100svh-1.5rem)] min-h-[26rem] w-full min-w-0 flex-col gap-3"
          : "mx-auto grid w-full max-w-6xl min-w-0 gap-5"
      }
    >
      <h1 className="sr-only">{t("productivityExtras.typing")}</h1>
      <nav aria-label={t("productivityExtras.typing")} className="flex flex-wrap items-center gap-2">
        <Link href="/" className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft aria-hidden className="size-4" />
          {language === "bn" ? "হোম" : "Home"}
        </Link>
        {(["test", "practice", "history"] as const).map((item) => (
          <Button
            key={item}
            type="button"
            size="sm"
            variant={section === item ? "default" : "outline"}
            aria-current={section === item ? "page" : undefined}
            onClick={() => setSection(item)}
          >
            {labels[item]}
          </Button>
        ))}
      </nav>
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

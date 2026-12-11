"use client"

import { useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import { localizeNumber } from "@/data/translations"
import {
  compareBirthDates,
  diffBetween,
  localWallClock,
  parseWallClock,
  validateBirthDate,
} from "@/lib/age-calculator"

import { BirthInputs, TargetInput, emptyBirth } from "./AgeInputs"
import { AgeResult, type ResultView } from "./AgeResult"

const tool = getTool("age-calculator")
const minuteMs = 60_000

function subscribeToMinute(notify: () => void) {
  let timeout: number
  function schedule() {
    timeout = window.setTimeout(
      () => {
        notify()
        schedule()
      },
      minuteMs - (Date.now() % minuteMs)
    )
  }
  function refreshWhenVisible() {
    if (document.visibilityState !== "visible") return
    window.clearTimeout(timeout)
    notify()
    schedule()
  }

  schedule()
  document.addEventListener("visibilitychange", refreshWhenVisible)
  return () => {
    window.clearTimeout(timeout)
    document.removeEventListener("visibilitychange", refreshWhenVisible)
  }
}

function currentMinute() {
  return Math.floor(Date.now() / minuteMs) * minuteMs
}
function serverMinute() {
  return null
}

export function AgeCalculatorTool() {
  const { t, language } = useTranslations()
  const minute = useSyncExternalStore(
    subscribeToMinute,
    currentMinute,
    serverMinute
  )
  const [mode, setMode] = useState<"myAge" | "compare">("myAge")
  const [view, setView] = useState<ResultView>("all")
  const [birth, setBirth] = useState(emptyBirth)
  const [first, setFirst] = useState(emptyBirth)
  const [second, setSecond] = useState(emptyBirth)
  const [chosenTarget, setChosenTarget] = useState<string | null>(null)

  const now = minute === null ? null : new Date(minute)
  const currentYear = now?.getFullYear() ?? 1900
  const targetText = chosenTarget ?? (now ? localWallClock(now) : "")
  const [targetDate, targetTime] = targetText.split("T")
  const parsedTarget = parseWallClock(targetDate, targetTime ?? "", currentYear)
  const target =
    parsedTarget.ok && !targetTime
      ? ({ ok: false, error: "invalidTime" } as const)
      : parsedTarget
  const ownBirth = parseWallClock(birth.date, birth.time, currentYear)
  const validatedBirth =
    ownBirth.ok && target.ok
      ? validateBirthDate(ownBirth.value, target.value)
      : ownBirth
  const firstBirth = parseWallClock(first.date, first.time, currentYear)
  const secondBirth = parseWallClock(second.date, second.time, currentYear)
  const comparison =
    firstBirth.ok && secondBirth.ok
      ? compareBirthDates(firstBirth.value, secondBirth.value)
      : null
  const age =
    validatedBirth.ok && target.ok
      ? diffBetween(validatedBirth.value, target.value)
      : null
  const Icon = tool.icon

  function person(number: number) {
    return t("age.person").replace("{number}", localizeNumber(number, language))
  }

  const comparisonText =
    comparison &&
    (comparison.older === null
      ? t("age.sameAge")
      : t("age.older").replace("{name}", () =>
          comparison.older === "first"
            ? first.name.trim() || person(1)
            : second.name.trim() || person(2)
        ))

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Link
          href="/tools"
          className="inline-flex w-fit items-center gap-1.5 rounded text-sm font-medium text-muted-foreground hover:text-brand focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("common.backToDashboard")}
        </Link>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Icon className="size-5" aria-hidden />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight">
            {tool.name[language]}
          </h1>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {tool.description[language]}
        </p>
      </header>

      <div
        role="group"
        aria-label={t("age.mode")}
        className="flex w-fit max-w-full flex-wrap gap-1 rounded-lg bg-muted p-1"
      >
        {(["myAge", "compare"] as const).map((option) => (
          <Button
            key={option}
            type="button"
            variant={mode === option ? "default" : "ghost"}
            aria-pressed={mode === option}
            onClick={() => setMode(option)}
            className="min-h-10 motion-reduce:transition-none"
          >
            {t(`age.${option}`)}
          </Button>
        ))}
      </div>

      <div className="grid max-w-6xl min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {mode === "myAge" ? (
          <div key="myAge" className="min-w-0 space-y-4">
            <BirthInputs
              birth={birth}
              currentYear={currentYear}
              error={validatedBirth.ok ? undefined : validatedBirth.error}
              onChange={setBirth}
            />
            <TargetInput
              value={targetText}
              currentYear={currentYear}
              error={target.ok ? undefined : target.error}
              onChange={setChosenTarget}
              onUseNow={() => setChosenTarget(null)}
            />
          </div>
        ) : (
          <div key="compare" className="min-w-0 space-y-4">
            <BirthInputs
              birth={first}
              person={person(1)}
              currentYear={currentYear}
              error={firstBirth.ok ? undefined : firstBirth.error}
              onChange={setFirst}
            />
            <BirthInputs
              birth={second}
              person={person(2)}
              currentYear={currentYear}
              error={secondBirth.ok ? undefined : secondBirth.error}
              onChange={setSecond}
            />
          </div>
        )}
        <AgeResult
          difference={mode === "myAge" ? age : (comparison?.difference ?? null)}
          comparison={
            mode === "compare" ? (comparisonText ?? undefined) : undefined
          }
          comparing={mode === "compare"}
          view={view}
          onViewChange={setView}
        />
      </div>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import { Timer } from "lucide-react"
import { CalcShell } from "@/components/tools/calc-kit/CalcShell"
import { DateField } from "@/components/tools/calc-kit/DateField"
import { InputCard } from "@/components/tools/calc-kit/InputCard"
import { ResultCard } from "@/components/tools/calc-kit/ResultCard"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import { localizeNumber } from "@/data/translations"
import { countdownParts, targetTimestamp } from "@/lib/countdown-calculator"
import { displayDate } from "@/lib/days-between-dates"
import { parseDate } from "@/lib/working-days-calculator"

const tool = getTool("countdown-calculator")
export function CountdownTool() {
  const { t, language } = useTranslations()
  const [date, setDate] = useState("")
  const [time, setTime] = useState("00:00")
  const [timeInvalid, setTimeInvalid] = useState(false)
  const formattedDate = displayDate(date)
  const badDate =
    formattedDate.length === 10 && parseDate(formattedDate) === null
  const target = timeInvalid ? null : targetTimestamp(date, time)
  function reset() {
    setDate("")
    setTime("00:00")
    setTimeInvalid(false)
  }
  function example() {
    const next = new Date()
    next.setDate(next.getDate() + 7)
    setDate(
      `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`
    )
    setTime("00:00")
    setTimeInvalid(false)
  }

  return (
    <CalcShell
      icon={Timer}
      title={tool.name[language]}
      description={tool.description[language]}
      input={
        <InputCard onExample={example} onReset={reset}>
          <DateField
            label={t("countdown.date")}
            value={date}
            onChange={setDate}
            currentYear={2100}
            error={badDate ? "invalidDate" : undefined}
          />
          <label className="block space-y-1.5 text-sm font-medium">
            <span>{t("countdown.time")}</span>
            <Input
              type="time"
              value={time}
              required
              aria-invalid={timeInvalid || undefined}
              onChange={(event) => {
                setTime(event.currentTarget.value)
                setTimeInvalid(event.currentTarget.validity.badInput)
              }}
              onBlur={(event) =>
                setTimeInvalid(
                  !event.currentTarget.value ||
                    event.currentTarget.validity.badInput
                )
              }
            />
          </label>
          {(timeInvalid ||
            (formattedDate.length === 10 &&
              !badDate &&
              time &&
              target === null)) && (
            <p role="alert" className="text-sm text-destructive">
              {t("countdown.invalidTime")}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            {t("countdown.local")}
          </p>
          <Button type="button" variant="outline" onClick={reset}>
            {t("countdown.clear")}
          </Button>
        </InputCard>
      }
      result={<CountdownResult target={target} />}
    />
  )
}

function CountdownResult({ target }: { target: number | null }) {
  const { t, language } = useTranslations()
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (target === null) return
    const update = () => setNow(Date.now())
    const initial = window.setTimeout(update, 0)
    const timer = window.setInterval(update, 1000)
    document.addEventListener("visibilitychange", update)
    return () => {
      window.clearTimeout(initial)
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", update)
    }
  }, [target])
  const parts =
    target === null || now === null ? null : countdownParts(target, now)
  const finished = target !== null && now !== null && target <= now
  const number = (value: number) => localizeNumber(value, language)
  const summary = parts
    ? `${t("countdown.name")}: ${number(parts.days)} ${t("countdown.days")}, ${number(parts.hours)} ${t("countdown.hours")}, ${number(parts.minutes)} ${t("countdown.minutes")}, ${number(parts.seconds)} ${t("countdown.seconds")}`
    : ""
  return (
    <ResultCard
      animateChanges={false}
      label={t("countdown.name")}
      primary={
        parts ? (
          finished ? (
            t("countdown.finished")
          ) : (
            <span className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(["days", "hours", "minutes", "seconds"] as const).map(
                (unit) => (
                  <span
                    key={unit}
                    className="block min-w-0 rounded-xl border border-border bg-surface p-3 text-center"
                  >
                    <span className="block text-2xl font-semibold tabular-nums sm:text-3xl">
                      {number(parts[unit])}
                    </span>
                    <span className="block text-xs font-medium text-muted-foreground">
                      {t(`countdown.${unit}`)}
                    </span>
                  </span>
                )
              )}
            </span>
          )
        ) : (
          ""
        )
      }
      plainText={summary}
      empty={!parts}
      emptyMessage={t("calc.empty")}
    />
  )
}

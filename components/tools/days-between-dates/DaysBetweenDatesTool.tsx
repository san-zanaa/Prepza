"use client"

import { useState } from "react"
import { ArrowLeftRight, CalendarRange } from "lucide-react"
import { CalcShell } from "@/components/tools/calc-kit/CalcShell"
import { DateField } from "@/components/tools/calc-kit/DateField"
import { InputCard } from "@/components/tools/calc-kit/InputCard"
import { ResultCard } from "@/components/tools/calc-kit/ResultCard"
import { StepsPanel } from "@/components/tools/calc-kit/StepsPanel"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import { localizeNumber } from "@/data/translations"
import { daysBetween, displayDate } from "@/lib/days-between-dates"
import { parseDate } from "@/lib/working-days-calculator"

const tool = getTool("days-between-dates")

export function DaysBetweenDatesTool() {
  const { t, language } = useTranslations()
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")
  const value = daysBetween(start, end)
  const localize = (text: string) =>
    text.replace(/[0-9]/g, (digit) => localizeNumber(Number(digit), language))
  const invalid = (date: string) =>
    displayDate(date).length === 10 && parseDate(displayDate(date)) === null
  const invalidStart = invalid(start)
  const invalidEnd = invalid(end)
  const summary =
    value === null
      ? ""
      : `${t("daysBetween.result")}: ${localizeNumber(value, language)} ${t("daysBetween.days")}\n${t("working.start")}: ${localize(displayDate(start))}\n${t("working.end")}: ${localize(displayDate(end))}`
  const steps =
    value === null
      ? []
      : [
          {
            id: "difference",
            formula: `${t("daysBetween.step")}: | ${localize(displayDate(end))} − ${localize(displayDate(start))} | = ${localizeNumber(value, language)} ${t("daysBetween.days")}`,
          },
        ]

  return (
    <CalcShell
      icon={CalendarRange}
      title={tool.name[language]}
      description={tool.description[language]}
      input={
        <InputCard
          onExample={() => {
            setStart("2024-01-01")
            setEnd("2024-01-31")
          }}
          onReset={() => {
            setStart("")
            setEnd("")
          }}
        >
          <DateField
            label={t("working.start")}
            value={start}
            onChange={setStart}
            currentYear={2100}
            error={invalidStart ? "invalidDate" : undefined}
          />
          <DateField
            label={t("working.end")}
            value={end}
            onChange={setEnd}
            currentYear={2100}
            error={invalidEnd ? "invalidDate" : undefined}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setStart(end)
                setEnd(start)
              }}
            >
              <ArrowLeftRight aria-hidden />
              {t("daysBetween.swap")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setStart("")
                setEnd("")
              }}
            >
              {t("daysBetween.clear")}
            </Button>
          </div>
        </InputCard>
      }
      result={
        <div className="space-y-4">
          <ResultCard
            label={t("daysBetween.result")}
            primary={value === null ? "" : localizeNumber(value, language)}
            plainText={summary}
            empty={value === null}
            emptyMessage={t("calc.empty")}
            chips={
              value === null
                ? []
                : [
                    {
                      id: "start",
                      text: `${t("working.start")}: ${localize(displayDate(start))}`,
                    },
                    {
                      id: "end",
                      text: `${t("working.end")}: ${localize(displayDate(end))}`,
                    },
                  ]
            }
          />
          <StepsPanel steps={steps} />
        </div>
      }
    />
  )
}

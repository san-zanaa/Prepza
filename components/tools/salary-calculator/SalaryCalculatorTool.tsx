"use client"

import { useId, useState } from "react"
import { Banknote } from "lucide-react"

import { CalcShell } from "@/components/tools/calc-kit/CalcShell"
import { InputCard, NumberField } from "@/components/tools/calc-kit/InputCard"
import { ResultCard } from "@/components/tools/calc-kit/ResultCard"
import { StepsPanel } from "@/components/tools/calc-kit/StepsPanel"
import { localizeDecimal } from "@/components/tools/calc-kit/format"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import {
  calculateSalary,
  periods,
  type SalaryPeriod,
} from "@/lib/salary-calculator"

const tool = getTool("salary-calculator")

export function SalaryCalculatorTool() {
  const { t, language } = useTranslations()
  const selectId = useId()
  const [period, setPeriod] = useState<SalaryPeriod>("monthly")
  const [amount, setAmount] = useState("")
  const [hours, setHours] = useState("40")
  const [days, setDays] = useState("5")
  const [weeks, setWeeks] = useState("52")
  const outcome = calculateSalary({ amount, period, hours, days, weeks })
  const result = outcome.state === "ok" ? outcome : null
  const localize = (value: string) => localizeDecimal(value, language)
  const money = (value: string) => {
    const [whole, decimal] = value.split(".")
    return localize(whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + decimal)
  }
  const label = (value: SalaryPeriod) => t(`salary.${value}`)
  const error =
    outcome.state === "error"
      ? t(
          outcome.error === "invalid"
            ? "calc.invalidNumber"
            : `salary.${outcome.error}`
        )
      : undefined
  const fieldError = (field: "amount" | "hours" | "days" | "weeks") =>
    outcome.state === "error" && outcome.field === field ? error : undefined
  const summary = result
    ? periods
        .map((item) => `${label(item)}: ${money(result.values[item])}`)
        .join("\n")
    : ""
  const steps = result
    ? [
        {
          id: "year",
          formula: `${t("salary.yearFormula")}: ${localize(amount)} × ${localize(result.factors[period])} = ${money(result.yearly)}`,
        },
        ...periods.map((item) => ({
          id: item,
          formula: `${label(item)} — ${t("salary.periodFormula")}: ${money(result.yearly)} ÷ ${localize(result.factors[item])} = ${money(result.values[item])}`,
        })),
      ]
    : []

  function reset() {
    setAmount("")
    setPeriod("monthly")
    setHours("40")
    setDays("5")
    setWeeks("52")
  }

  return (
    <CalcShell
      icon={Banknote}
      title={tool.name[language]}
      description={tool.description[language]}
      input={
        <InputCard
          onExample={() => {
            setAmount("50000")
            setPeriod("monthly")
            setHours("40")
            setDays("5")
            setWeeks("52")
          }}
          onReset={reset}
        >
          <NumberField
            label={t("salary.amount")}
            value={amount}
            onValueChange={setAmount}
            error={fieldError("amount")}
          />
          <div className="space-y-1.5">
            <label htmlFor={selectId} className="block text-sm font-medium">
              {t("salary.period")}
            </label>
            <select
              id={selectId}
              value={period}
              onChange={(event) =>
                setPeriod(event.currentTarget.value as SalaryPeriod)
              }
              className="h-12 w-full rounded-xl border border-border bg-background px-3 text-base text-foreground focus-visible:outline-2 focus-visible:outline-primary"
            >
              {periods.map((item) => (
                <option key={item} value={item}>
                  {label(item)}
                </option>
              ))}
            </select>
          </div>
          <fieldset className="space-y-4 rounded-xl border border-border p-4">
            <legend className="px-1 text-sm font-semibold">
              {t("salary.schedule")}
            </legend>
            <NumberField
              label={t("salary.hours")}
              value={hours}
              onValueChange={setHours}
              error={fieldError("hours")}
            />
            <NumberField
              label={t("salary.days")}
              value={days}
              onValueChange={setDays}
              error={fieldError("days")}
            />
            <NumberField
              label={t("salary.weeks")}
              value={weeks}
              onValueChange={setWeeks}
              error={fieldError("weeks")}
            />
          </fieldset>
        </InputCard>
      }
      result={
        <div className="space-y-4">
          <ResultCard
            label={t("salary.estimated")}
            primary={result ? money(result.yearly) : ""}
            plainText={summary}
            empty={outcome.state === "empty"}
            error={error}
            emptyMessage={t("calc.empty")}
          />
          {result && (
            <>
              <div
                aria-label={t("salary.period")}
                className="overflow-hidden rounded-xl border border-border bg-surface"
              >
                {periods.map((item) => (
                  <div
                    key={item}
                    className={`flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 last:border-0 ${item === period ? "border-s-4 border-s-primary bg-accent" : ""}`}
                  >
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {label(item)}{" "}
                      {item === period && (
                        <span className="rounded-full border border-primary px-2 py-0.5 text-xs">
                          {t("salary.entered")}
                        </span>
                      )}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {money(result.values[item])}
                    </span>
                  </div>
                ))}
              </div>
              <StepsPanel steps={steps} />
              <p className="text-sm text-muted-foreground">
                {t("salary.note")}
              </p>
            </>
          )}
        </div>
      }
    />
  )
}

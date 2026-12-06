"use client"

import { useMemo, useState } from "react"
import { PiggyBank } from "lucide-react"

import { CalcShell, SegmentedControl } from "@/components/tools/calc-kit/CalcShell"
import { InputCard, NumberField } from "@/components/tools/calc-kit/InputCard"
import { ResultCard } from "@/components/tools/calc-kit/ResultCard"
import { StepsPanel } from "@/components/tools/calc-kit/StepsPanel"
import { formatRounded, localizeDecimal } from "@/components/tools/calc-kit/format"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import {
  calculateSavings,
  validateSavings,
  type SavingsError,
  type SavingsFrequency,
  type SavingsInput,
} from "@/lib/savings-calculator"
import { cn } from "@/lib/utils"

const tool = getTool("savings-calculator")

export function SavingsCalculatorTool() {
  const { t, language } = useTranslations()
  const [startingBalance, setStartingBalance] = useState("")
  const [deposit, setDeposit] = useState("")
  const [frequency, setFrequency] = useState<SavingsFrequency>("monthly")
  const [years, setYears] = useState("")
  const [months, setMonths] = useState("")
  const [rate, setRate] = useState("")

  const input: SavingsInput = { startingBalance, deposit, frequency, years, months, rate }

  const error = validateSavings(input)
  const result = error ? null : calculateSavings(input)

  const errorMessage = error
    ? error === "empty"
      ? t("savings.errorEmpty")
      : error === "duration"
        ? t("savings.errorDuration")
        : error === "range"
          ? t("savings.errorRange")
          : error === "rate"
            ? t("savings.errorRate")
            : t("savings.errorNegative")
    : undefined

  const empty = !result && !errorMessage

  const plainText = result
    ? `${t("savings.estimatedSavings")}: ${result.finalBalance.toFixed(2)}`
    : ""

  function example() {
    setStartingBalance("0")
    setDeposit("1000")
    setFrequency("monthly")
    setYears("1")
    setMonths("0")
    setRate("0")
  }
  function reset() {
    setStartingBalance("")
    setDeposit("")
    setFrequency("monthly")
    setYears("")
    setMonths("")
    setRate("")
  }

  const localize = (text: string) => localizeDecimal(text, language)

  return (
    <CalcShell
      icon={PiggyBank}
      title={tool.name[language]}
      description={tool.description[language]}
      input={
        <InputCard onExample={example} onReset={reset}>
          <NumberField label={t("savings.startingBalance")} value={startingBalance} onValueChange={setStartingBalance} />
          <NumberField label={t("savings.deposit")} value={deposit} onValueChange={setDeposit} />
          <div className="flex gap-2">
            <button type="button" onClick={() => setFrequency("monthly")} className={cn("rounded-full px-3 py-1 text-sm", frequency === "monthly" && "bg-primary text-primary-foreground")}>{t("savings.monthly")}</button>
            <button type="button" onClick={() => setFrequency("yearly")} className={cn("rounded-full px-3 py-1 text-sm", frequency === "yearly" && "bg-primary text-primary-foreground")}>{t("savings.yearly")}</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NumberField label={t("savings.durationYears")} value={years} onValueChange={setYears} />
            <NumberField label={t("savings.durationMonths")} value={months} onValueChange={setMonths} />
          </div>
          <NumberField label={t("savings.rate")} value={rate} onValueChange={setRate} unit="%" />
        </InputCard>
      }
      result={
        <ResultCard
          label={t("savings.estimatedSavings")}
          primary={result ? result.finalBalance.toFixed(2) : ""}
          plainText={plainText}
          empty={empty}
          error={errorMessage}
          emptyMessage={t("savings.empty")}
          countValue={result?.finalBalance}
          formatCount={(v) => v.toFixed(2)}
          chips={
            result
              ? [
                  { id: "dep", text: `${t("savings.totalDeposited")}: ${result.totalDeposited.toFixed(2)}` },
                  ...(Number(rate) > 0 ? [{ id: "int", text: `${t("savings.interestEarned")}: ${result.interestEarned.toFixed(2)}` }] : []),
                  { id: "dur", text: `${t("savings.duration")}: ${result.years}y ${result.months}m` },
                ]
              : []
          }
        />
      }
    />
  )
}

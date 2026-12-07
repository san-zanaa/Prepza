"use client"

import { useState } from "react"
import { PiggyBank } from "lucide-react"

import {
  CalcShell,
  SegmentedControl,
} from "@/components/tools/calc-kit/CalcShell"
import { InputCard, NumberField } from "@/components/tools/calc-kit/InputCard"
import { ResultCard } from "@/components/tools/calc-kit/ResultCard"
import { StepsPanel } from "@/components/tools/calc-kit/StepsPanel"
import { localizeDecimal } from "@/components/tools/calc-kit/format"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import { localizeNumber } from "@/data/translations"
import {
  calculateSavings,
  formatMoney,
  parseAmount,
  validateSavings,
  type SavingsFrequency,
  type SavingsInput,
} from "@/lib/savings-calculator"

const tool = getTool("savings-calculator")

export function SavingsCalculatorTool() {
  const { t, language } = useTranslations()
  const [startingBalance, setStartingBalance] = useState("")
  const [deposit, setDeposit] = useState("")
  const [frequency, setFrequency] = useState<SavingsFrequency>("monthly")
  const [years, setYears] = useState("")
  const [months, setMonths] = useState("")
  const [rate, setRate] = useState("")
  const input: SavingsInput = {
    startingBalance,
    deposit,
    frequency,
    years,
    months,
    rate,
  }
  const error = validateSavings(input)
  const result = error ? null : calculateSavings(input)
  const money = (value: number) => localizeDecimal(formatMoney(value), language)
  const number = (value: number) => localizeNumber(value, language)
  const unit = (value: number, kind: "year" | "month") =>
    `${number(value)} ${t(`savings.${kind}${value === 1 ? "One" : "Many"}`)}`
  const duration = result
    ? [
        result.years ? unit(result.years, "year") : "",
        result.months ? unit(result.months, "month") : "",
      ]
        .filter(Boolean)
        .join(" ")
    : ""
  const errorMessage = error
    ? t(
        error === "empty"
          ? "savings.errorEmpty"
          : error === "duration"
            ? "savings.errorDuration"
            : error === "range"
              ? "savings.errorRange"
              : error === "rate"
                ? "savings.errorRate"
                : "savings.errorNegative"
      )
    : undefined
  const summary = result
    ? [
        `${t("savings.estimatedSavings")}: ${money(result.finalBalance)}`,
        `${t("savings.totalDeposited")}: ${money(result.totalDeposited)}`,
        `${t("savings.interestEarned")}: ${money(result.interestEarned)}`,
        `${t("savings.duration")}: ${duration}`,
      ].join("\n")
    : ""
  const count = result
    ? frequency === "monthly"
      ? result.years * 12 + result.months
      : Math.ceil((result.years * 12 + result.months) / 12)
    : 0
  const steps = result
    ? [
        {
          id: "deposits",
          formula: `${t("savings.depositsFormula")} = ${money(parseAmount(startingBalance) ?? 0)} + ${money(parseAmount(deposit) ?? 0)} × ${number(count)} = ${money(result.totalDeposited)}`,
        },
        ...((parseAmount(rate) ?? 0) > 0
          ? [
              {
                id: "rate",
                formula: `${t("savings.rateFormula")} = ${localizeDecimal(rate, language)}% ÷ ${number(12)} = ${localizeDecimal(String((parseAmount(rate) ?? 0) / 12), language)}%`,
              },
              {
                id: "balance",
                formula: `${t("savings.balanceFormula")} = (${money(parseAmount(startingBalance) ?? 0)} + ${money(parseAmount(deposit) ?? 0)}) × (1 + ${localizeDecimal(String((parseAmount(rate) ?? 0) / 1200), language)}) … = ${money(result.finalBalance)}`,
              },
            ]
          : [
              {
                id: "zero",
                formula: `${t("savings.zeroFormula")} ${money(result.finalBalance)}`,
              },
            ]),
      ]
    : []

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

  const rowLabel = (row: { year: number; partialMonths: number }) =>
    `${t("savings.year")} ${number(row.year)}${row.partialMonths < 12 ? ` (${unit(row.partialMonths, "month")})` : ""}`

  return (
    <CalcShell
      icon={PiggyBank}
      title={tool.name[language]}
      description={tool.description[language]}
      input={
        <InputCard onExample={example} onReset={reset}>
          <NumberField
            label={t("savings.startingBalance")}
            value={startingBalance}
            onValueChange={setStartingBalance}
          />
          <NumberField
            label={t("savings.deposit")}
            value={deposit}
            onValueChange={setDeposit}
          />
          <SegmentedControl
            label={t("savings.frequency")}
            value={frequency}
            onChange={setFrequency}
            options={[
              { id: "monthly", label: t("savings.monthly") },
              { id: "yearly", label: t("savings.yearly") },
            ]}
          />
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label={t("savings.durationYears")}
              value={years}
              onValueChange={setYears}
            />
            <NumberField
              label={t("savings.durationMonths")}
              value={months}
              onValueChange={setMonths}
            />
          </div>
          <NumberField
            label={t("savings.rate")}
            value={rate}
            onValueChange={setRate}
            unit="%"
          />
        </InputCard>
      }
      result={
        <div className="space-y-4">
          <ResultCard
            label={t("savings.estimatedSavings")}
            primary={result ? money(result.finalBalance) : ""}
            plainText={summary}
            empty={!result && !errorMessage}
            error={errorMessage}
            emptyMessage={t("savings.empty")}
            countValue={result?.finalBalance}
            formatCount={money}
            chips={
              result
                ? [
                    {
                      id: "dep",
                      text: `${t("savings.totalDeposited")}: ${money(result.totalDeposited)}`,
                    },
                    {
                      id: "int",
                      text: `${t("savings.interestEarned")}: ${money(result.interestEarned)}`,
                    },
                    {
                      id: "dur",
                      text: `${t("savings.duration")}: ${duration}`,
                    },
                  ]
                : []
            }
          />
          {result && (
            <>
              <section
                aria-label={t("savings.chart")}
                className="space-y-3 rounded-xl border border-border bg-surface p-4"
              >
                <h2 className="font-semibold">{t("savings.chart")}</h2>
                <div className="flex flex-wrap gap-4 text-xs">
                  <span>
                    <span
                      aria-hidden
                      className="me-1 inline-block size-2.5 rounded-sm bg-primary"
                    />
                    {t("savings.totalDeposited")}
                  </span>
                  <span>
                    <span
                      aria-hidden
                      className="me-1 inline-block size-2.5 rounded-sm bg-success"
                    />
                    {t("savings.interestEarned")}
                  </span>
                </div>
                <div className="space-y-2">
                  {result.chart.map((row) => (
                    <div
                      key={row.year}
                      className="flex items-center gap-2 text-xs"
                    >
                      <span className="w-24 shrink-0">{rowLabel(row)}</span>
                      <div
                        role="img"
                        aria-label={`${rowLabel(row)}, ${t("savings.totalDeposited")} ${money(row.deposited)}, ${t("savings.interestEarned")} ${money(row.interest)}, ${t("savings.balance")} ${money(row.balance)}`}
                        title={`${rowLabel(row)}: ${money(row.balance)}`}
                        className="flex h-4 min-w-0 flex-1 overflow-hidden rounded bg-muted"
                      >
                        <span
                          className="bg-primary"
                          style={{
                            width: `${(row.deposited / result.finalBalance) * 100}%`,
                          }}
                        />
                        <span
                          className="bg-success"
                          style={{
                            width: `${(row.interest / result.finalBalance) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="tabular-nums">{money(row.balance)}</span>
                    </div>
                  ))}
                </div>
              </section>
              <details className="rounded-xl border border-border bg-surface p-4">
                <summary className="cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-primary">
                  {t("savings.table")}
                </summary>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr>
                        {[
                          t("savings.year"),
                          t("savings.totalDeposited"),
                          t("savings.interestEarned"),
                          t("savings.balance"),
                        ].map((label) => (
                          <th key={label} scope="col" className="p-2">
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.map((row) => (
                        <tr key={row.year} className="border-t border-border">
                          <th scope="row" className="p-2 font-medium">
                            {rowLabel(row)}
                          </th>
                          <td className="p-2">{money(row.deposited)}</td>
                          <td className="p-2">{money(row.interest)}</td>
                          <td className="p-2">{money(row.balance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
              <StepsPanel steps={steps} />
              <p className="text-sm text-muted-foreground">
                {t("savings.note")}
              </p>
            </>
          )}
        </div>
      }
    />
  )
}

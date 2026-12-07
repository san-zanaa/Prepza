"use client"

import { useState } from "react"
import { Receipt } from "lucide-react"

import {
  CalcShell,
  type SegmentOption,
} from "@/components/tools/calc-kit/CalcShell"
import { InputCard, NumberField } from "@/components/tools/calc-kit/InputCard"
import { ResultCard } from "@/components/tools/calc-kit/ResultCard"
import { StepsPanel } from "@/components/tools/calc-kit/StepsPanel"
import { localizeDecimal } from "@/components/tools/calc-kit/format"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import { calculateTax, type TaxMode } from "@/lib/tax-calculator"

const tool = getTool("tax-calculator")

export function TaxCalculatorTool() {
  const { t, language } = useTranslations()
  const [mode, setMode] = useState<TaxMode>("add")
  const [amount, setAmount] = useState("")
  const [rate, setRate] = useState("")
  const outcome = calculateTax(mode, amount, rate)
  const money = (value: string) => {
    const [whole, decimal] = value.split(".")
    return localizeDecimal(
      whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + decimal,
      language
    )
  }
  const localize = (value: string) => localizeDecimal(value, language)
  const modes: SegmentOption<TaxMode>[] = [
    { id: "add", label: t("tax.add") },
    { id: "remove", label: t("tax.remove") },
  ]
  const error =
    outcome.state === "error"
      ? t(
          outcome.error === "invalid"
            ? "calc.invalidNumber"
            : `tax.${outcome.error}`
        )
      : undefined
  const result = outcome.state === "ok" ? outcome : null
  const beforeLabel = t("tax.before")
  const totalLabel = t(mode === "add" ? "tax.total" : "tax.including")
  const summary = result
    ? [
        `${beforeLabel}: ${money(result.before)}`,
        `${t("tax.amount")}: ${money(result.tax)}`,
        `${totalLabel}: ${money(result.total)}`,
        `${t("tax.rate")}: ${localize(result.rate)}%`,
      ].join("\n")
    : ""
  const taxPercent =
    result && Number(result.total)
      ? (Number(result.tax) / Number(result.total)) * 100
      : 0
  const beforePercent = result && Number(result.total) ? 100 - taxPercent : 0
  const percentage = (value: number) => localize(value.toFixed(2)) + "%"
  const steps = result
    ? [
        {
          id: "formula",
          formula:
            mode === "add"
              ? `${t("tax.addFormula")}: ${localize(amount)} × ${localize(result.rate)} ÷ ${localize("100")} = ${localize(result.raw)} → ${money(result.tax)}`
              : `${t("tax.removeFormula")}: ${localize(amount)} ÷ (1 + ${localize(result.rate)} ÷ ${localize("100")}) = ${localize(result.raw)} → ${money(result.before)}`,
        },
        {
          id: "remaining",
          formula:
            mode === "add"
              ? `${t("tax.remainder")}: ${money(result.before)} + ${money(result.tax)} = ${money(result.total)}`
              : `${t("tax.remainder")}: ${money(result.total)} − ${money(result.before)} = ${money(result.tax)}`,
        },
      ]
    : []

  return (
    <CalcShell
      icon={Receipt}
      title={tool.name[language]}
      description={tool.description[language]}
      modeLabel={tool.name[language]}
      mode={mode}
      modes={modes}
      onModeChange={setMode}
      input={
        <InputCard
          onExample={() => {
            setAmount(mode === "add" ? "1000" : "1150")
            setRate("15")
          }}
          onReset={() => {
            setAmount("")
            setRate("")
            setMode("add")
          }}
        >
          <NumberField
            label={t(mode === "add" ? "tax.before" : "tax.including")}
            value={amount}
            onValueChange={setAmount}
            error={
              outcome.state === "error" && outcome.field === "amount"
                ? error
                : undefined
            }
          />
          <NumberField
            label={t("tax.rate")}
            value={rate}
            onValueChange={setRate}
            unit="%"
            error={
              outcome.state === "error" && outcome.field === "rate"
                ? error
                : undefined
            }
          />
        </InputCard>
      }
      result={
        <div className="space-y-4">
          <ResultCard
            label={t(mode === "add" ? "tax.total" : "tax.before")}
            primary={
              result ? money(mode === "add" ? result.total : result.before) : ""
            }
            plainText={summary}
            empty={outcome.state === "empty"}
            error={error}
            emptyMessage={t("calc.empty")}
            chips={
              result
                ? [
                    {
                      id: "before",
                      text: `${beforeLabel}: ${money(result.before)}`,
                    },
                    {
                      id: "tax",
                      text: `${t("tax.amount")}: ${money(result.tax)}`,
                    },
                    {
                      id: "total",
                      text: `${totalLabel}: ${money(result.total)}`,
                    },
                    {
                      id: "rate",
                      text: `${t("tax.rate")}: ${localize(result.rate)}%`,
                    },
                  ]
                : []
            }
          />
          {result && (
            <>
              <section
                aria-label={t("tax.split")}
                className="space-y-3 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
              >
                <h2 className="text-sm font-semibold">{t("tax.split")}</h2>
                <div
                  role="img"
                  aria-label={`${beforeLabel} ${money(result.before)} (${percentage(beforePercent)}), ${t("tax.amount")} ${money(result.tax)} (${percentage(taxPercent)})`}
                  className="flex h-4 overflow-hidden rounded-full bg-muted"
                >
                  <span
                    className="bg-primary"
                    style={{ width: `${beforePercent}%` }}
                  />
                  <span
                    className="bg-success"
                    style={{ width: `${taxPercent}%` }}
                  />
                </div>
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span>
                    <span
                      aria-hidden
                      className="me-1 inline-block size-2.5 rounded-sm bg-primary"
                    />
                    {beforeLabel}: {money(result.before)} (
                    {percentage(beforePercent)})
                  </span>
                  <span>
                    <span
                      aria-hidden
                      className="me-1 inline-block size-2.5 rounded-sm bg-success"
                    />
                    {t("tax.amount")}: {money(result.tax)} (
                    {percentage(taxPercent)})
                  </span>
                </div>
              </section>
              <StepsPanel steps={steps} />
              <p className="text-sm text-muted-foreground">{t("tax.note")}</p>
            </>
          )}
        </div>
      }
    />
  )
}

"use client"

import { useId, useMemo, useState } from "react"
import { Plus, RotateCcw, Sigma, Trash2 } from "lucide-react"

import { CalcShell } from "@/components/tools/calc-kit/CalcShell"
import { InputCard, NumberField } from "@/components/tools/calc-kit/InputCard"
import {
  ResultCard,
  type ResultChip,
} from "@/components/tools/calc-kit/ResultCard"
import { StepsPanel, type CalcStep } from "@/components/tools/calc-kit/StepsPanel"
import { formatRounded, localizeDecimal } from "@/components/tools/calc-kit/format"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getTool } from "@/data/tools"
import {
  evaluateAverageInputs,
  validateAverageField,
} from "@/lib/average-calculator"
import { decimalString } from "@/lib/calc-rational"
import { cn } from "@/lib/utils"

const tool = getTool("average-calculator")

const MIN_FIELDS = 2
const MAX_FIELDS = 100
const MAX_PLACES = 10
const PLACES = Array.from({ length: MAX_PLACES + 1 }, (_, index) => index)

type Places = "auto" | number

const emptyInputs = (): string[] => Array.from({ length: MIN_FIELDS }, () => "")

function formatSumExpression(values: readonly string[]): string {
  return values
    .map((value, index) => (index > 0 && value.startsWith("-") ? `(${value})` : value))
    .join(" + ")
}

export function AverageCalculatorTool() {
  const { t, language } = useTranslations()
  const placesId = useId()
  const [inputs, setInputs] = useState<string[]>(emptyInputs)
  const [places, setPlaces] = useState<Places>("auto")

  const outcome = useMemo(() => evaluateAverageInputs(inputs), [inputs])

  const localize = (value: string) => localizeDecimal(value, language)
  const fixedPlaces = places === "auto" ? null : places

  const ok = outcome.state === "ok"
  const meanText = ok
    ? fixedPlaces === null
      ? decimalString(outcome.mean)
      : decimalString(outcome.mean, fixedPlaces, false)
    : ""
  const sumText = ok ? decimalString(outcome.sum) : ""

  const chips: ResultChip[] = ok
    ? [
        {
          id: "count",
          text: t("average.chipCount").replace(
            "{value}",
            localizeNumber(outcome.count, language)
          ),
        },
        {
          id: "sum",
          text: t("average.chipSum").replace("{value}", localize(sumText)),
        },
      ]
    : []

  const steps: CalcStep[] = ok
    ? [
        {
          id: "list",
          formula: t("average.stepList").replace(
            "{numbers}",
            outcome.values.map((value) => localize(value)).join(", ")
          ),
        },
        {
          id: "sum",
          formula: t("average.stepSum")
            .replace("{expression}", localize(formatSumExpression(outcome.values)))
            .replace("{sum}", localize(sumText)),
        },
        {
          id: "count",
          formula: t("average.stepCount").replace(
            "{count}",
            localizeNumber(outcome.count, language)
          ),
        },
        {
          id: "average",
          formula: t("average.stepAverage")
            .replace("{sum}", localize(sumText))
            .replace("{count}", localizeNumber(outcome.count, language))
            .replace("{average}", localize(meanText)),
        },
      ]
    : []

  const plainText = ok
    ? [localize(meanText), ...chips.map((chip) => chip.text)].join("\n")
    : ""

  const numericMean = Number(meanText)
  const countValue = ok && Number.isFinite(numericMean) ? numericMean : undefined
  const formatCount = (value: number): string =>
    localize(formatRounded(value, fixedPlaces ?? MAX_PLACES))

  function updateInput(index: number, value: string) {
    setInputs((current) =>
      current.map((item, position) => (position === index ? value : item))
    )
  }

  function addNumber() {
    setInputs((current) =>
      current.length >= MAX_FIELDS ? current : [...current, ""]
    )
  }

  function removeNumber(index: number) {
    setInputs((current) =>
      current.length <= MIN_FIELDS
        ? current
        : current.filter((_, position) => position !== index)
    )
  }

  function clearAll() {
    setInputs(emptyInputs())
    setPlaces("auto")
  }

  function loadExample() {
    setInputs(["12", "18", "24", "30"])
    setPlaces("auto")
  }

  const errorMessage =
    outcome.state === "error"
      ? outcome.error === "tooMany"
        ? t("average.errorTooMany")
        : outcome.error === "overflow"
          ? t("calculator.overflow")
          : t("calc.invalidNumber")
      : undefined

  return (
    <CalcShell
      icon={tool.icon}
      title={tool.name[language]}
      description={tool.description[language]}
      input={
        <InputCard onExample={loadExample} onReset={clearAll}>
          <div className="space-y-4">
            <div className="space-y-3">
              {inputs.map((value, index) => {
                const label = t("average.numberLabel").replace(
                  "{n}",
                  localizeNumber(index + 1, language)
                )
                const fieldError =
                  validateAverageField(value) === "invalid"
                    ? t("calc.invalidNumber")
                    : undefined
                return (
                  <div key={index} className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <NumberField
                        label={label}
                        value={value}
                        placeholder={t("average.fieldPlaceholder")}
                        error={fieldError}
                        onValueChange={(nextValue) => updateInput(index, nextValue)}
                      />
                    </div>
                    {inputs.length > MIN_FIELDS ? (
                      <button
                        type="button"
                        onClick={() => removeNumber(index)}
                        aria-label={t("average.removeNumber").replace(
                          "{label}",
                          label
                        )}
                        title={t("average.removeNumber").replace("{label}", label)}
                        className="mt-7 grid size-12 shrink-0 place-items-center rounded-xl border border-border bg-surface text-muted-foreground transition-colors hover:border-destructive hover:text-destructive focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    ) : null}
                  </div>
                )
              })}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={addNumber}
                disabled={inputs.length >= MAX_FIELDS}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-sm font-medium transition-colors hover:border-primary hover:text-brand focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40"
              >
                <Plus className="size-4" aria-hidden />
                {t("average.addNumber")}
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-sm font-medium transition-colors hover:border-destructive hover:text-destructive focus-visible:outline-2 focus-visible:outline-primary"
              >
                <RotateCcw className="size-4" aria-hidden />
                {t("average.clearAll")}
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={placesId} className="block text-sm font-medium">
                {t("average.decimalPlaces")}
              </label>
              <select
                id={placesId}
                value={String(places)}
                onChange={(event) =>
                  setPlaces(
                    event.currentTarget.value === "auto"
                      ? "auto"
                      : Number(event.currentTarget.value)
                  )
                }
                className={cn(
                  "flex h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground",
                  "transition-[border-color,box-shadow] outline-none",
                  "focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15"
                )}
              >
                <option value="auto">{t("average.auto")}</option>
                {PLACES.map((place) => (
                  <option key={place} value={place}>
                    {localizeNumber(place, language)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </InputCard>
      }
      result={
        <>
          <ResultCard
            label={t("average.labelResult")}
            primary={localize(meanText)}
            plainText={plainText}
            chips={chips}
            countValue={countValue}
            formatCount={formatCount}
            error={errorMessage}
            empty={outcome.state === "empty"}
            emptyMessage={t("calc.empty")}
            emptyIcon={Sigma}
          />
          <div className="mt-4">
            <StepsPanel steps={steps} />
          </div>
        </>
      }
    />
  )
}

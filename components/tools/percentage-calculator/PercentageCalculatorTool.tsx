"use client"

import { useState, type ReactNode } from "react"
import { ArrowDown, ArrowUp, Percent } from "lucide-react"

import {
  CalcShell,
  SegmentedControl,
  type SegmentOption,
} from "@/components/tools/calc-kit/CalcShell"
import { InputCard, NumberField } from "@/components/tools/calc-kit/InputCard"
import {
  ResultCard,
  type ResultChip,
} from "@/components/tools/calc-kit/ResultCard"
import { StepsPanel, type CalcStep } from "@/components/tools/calc-kit/StepsPanel"
import { formatRounded, localizeDecimal } from "@/components/tools/calc-kit/format"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import { parseDecimalField } from "@/lib/calc-rational"
import {
  adjustPercent,
  findBase,
  percentChange,
  percentOf,
  whatPercent,
  type PercentAdjustDirection,
  type PercentDirection,
  type PercentError,
  type PercentMode,
} from "@/lib/percentage-calculator"
import { cn } from "@/lib/utils"

const tool = getTool("percentage-calculator")

type FieldKey = "x" | "y" | "a" | "b" | "value" | "percent"
type Fields = Record<FieldKey, string>

const emptyFields: Fields = { x: "", y: "", a: "", b: "", value: "", percent: "" }

const exampleFields: Record<PercentMode, Fields> = {
  of: { ...emptyFields, x: "20", y: "150" },
  whatPercent: { ...emptyFields, x: "1", y: "3" },
  change: { ...emptyFields, a: "50", b: "75" },
  adjust: { ...emptyFields, value: "200", percent: "15" },
  findBase: { ...emptyFields, x: "25", percent: "10" },
}

type Computed =
  | { kind: "empty" }
  | { kind: "error"; error: PercentError }
  | { kind: "value"; value: string; suffix: string; steps: string[] }
  | {
      kind: "change"
      percent: string
      difference: string
      direction: PercentDirection
      steps: string[]
    }
  | { kind: "adjust"; result: string; amount: string; steps: string[] }

export function PercentageCalculatorTool() {
  const { t, language } = useTranslations()
  const [mode, setMode] = useState<PercentMode>("of")
  const [fields, setFields] = useState<Fields>(emptyFields)
  const [direction, setDirection] =
    useState<PercentAdjustDirection>("increase")

  const modes: SegmentOption<PercentMode>[] = [
    { id: "of", label: t("percent.modeOf") },
    { id: "whatPercent", label: t("percent.modeWhat") },
    { id: "change", label: t("percent.modeChange") },
    { id: "adjust", label: t("percent.modeAdjust") },
    { id: "findBase", label: t("percent.modeFind") },
  ]

  function setField(key: FieldKey, value: string) {
    setFields((current) => ({ ...current, [key]: value }))
  }

  function fieldError(text: string): string | undefined {
    return parseDecimalField(text).status === "invalid"
      ? t("calc.invalidNumber")
      : undefined
  }

  function compute(): Computed {
    if (mode === "of" || mode === "whatPercent") {
      const outcome =
        mode === "of"
          ? percentOf(fields.x, fields.y)
          : whatPercent(fields.x, fields.y)
      if (outcome.state === "error") return { kind: "error", error: outcome.error }
      if (outcome.state === "empty") return { kind: "empty" }
      return {
        kind: "value",
        value: outcome.value,
        suffix: mode === "whatPercent" ? "%" : "",
        steps: outcome.steps,
      }
    }
    if (mode === "change") {
      const outcome = percentChange(fields.a, fields.b)
      if (outcome.state === "error") return { kind: "error", error: outcome.error }
      if (outcome.state === "empty") return { kind: "empty" }
      return { kind: "change", ...outcome }
    }
    if (mode === "adjust") {
      const outcome = adjustPercent(fields.value, fields.percent, direction)
      if (outcome.state === "error") return { kind: "error", error: outcome.error }
      if (outcome.state === "empty") return { kind: "empty" }
      return { kind: "adjust", ...outcome }
    }
    const outcome = findBase(fields.x, fields.percent)
    if (outcome.state === "error") return { kind: "error", error: outcome.error }
    if (outcome.state === "empty") return { kind: "empty" }
    return { kind: "value", value: outcome.value, suffix: "", steps: outcome.steps }
  }

  const computed = compute()

  function errorText(error: PercentError): string {
    switch (error) {
      case "zeroA":
        return t("percent.errorZeroA")
      case "zeroPercent":
        return t("percent.errorZeroPercent")
      case "zeroY":
        return t("percent.errorZeroY")
      default:
        return t("calc.invalidNumber")
    }
  }

  const localize = (text: string) => localizeDecimal(text, language)
  const dirSign =
    computed.kind === "change"
      ? computed.direction === "increase"
        ? "+"
        : computed.direction === "decrease"
          ? "−"
          : ""
      : ""

  const label =
    computed.kind === "change"
      ? t("percent.modeChange")
      : computed.kind === "adjust"
        ? t("percent.labelNew")
        : mode === "findBase"
          ? t("percent.labelWhole")
          : t("calc.result")

  const primary =
    computed.kind === "value"
      ? `${localize(computed.value)}${computed.suffix}`
      : computed.kind === "change"
        ? `${dirSign}${localize(computed.percent)}%`
        : computed.kind === "adjust"
          ? localize(computed.result)
          : ""

  const countValue =
    computed.kind === "value"
      ? Number(computed.value)
      : computed.kind === "change"
        ? Number(computed.percent)
        : computed.kind === "adjust"
          ? Number(computed.result)
          : undefined

  const formatCount = (value: number): string => {
    const text = localize(formatRounded(value))
    if (computed.kind === "change") return `${dirSign}${text}%`
    if (computed.kind === "value" && computed.suffix)
      return `${text}${computed.suffix}`
    return text
  }

  const amountSign = direction === "increase" ? "+" : "−"
  const chips: ResultChip[] =
    computed.kind === "change"
      ? [
          {
            id: "difference",
            text: t("percent.chipDifference").replace(
              "{value}",
              localize(computed.difference)
            ),
          },
        ]
      : computed.kind === "adjust"
        ? [
            {
              id: "amount",
              text: t("percent.chipAmount").replace(
                "{value}",
                `${amountSign}${localize(computed.amount)}`
              ),
            },
          ]
        : []

  const indicator: ReactNode =
    computed.kind === "change" ? (
      <span
        className={cn(
          "flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold",
          computed.direction === "increase"
            ? "bg-positive/10 text-positive"
            : computed.direction === "decrease"
              ? "bg-destructive/10 text-destructive"
              : "bg-muted text-muted-foreground"
        )}
      >
        {computed.direction === "increase" ? (
          <ArrowUp className="size-4" aria-hidden />
        ) : computed.direction === "decrease" ? (
          <ArrowDown className="size-4" aria-hidden />
        ) : null}
        {computed.direction === "increase"
          ? t("percent.increase")
          : computed.direction === "decrease"
            ? t("percent.decrease")
            : t("percent.none")}
      </span>
    ) : undefined

  const steps: CalcStep[] =
    "steps" in computed
      ? computed.steps.map((formula, index) => ({
          id: String(index),
          formula: localize(formula),
        }))
      : []

  const plainText = [primary, ...chips.map((chip) => chip.text)].join("\n")
  const icon = tool.icon

  return (
    <CalcShell<PercentMode>
      icon={icon}
      title={tool.name[language]}
      description={tool.description[language]}
      modeLabel={t("calc.mode")}
      mode={mode}
      modes={modes}
      onModeChange={setMode}
      input={
        <InputCard
          onExample={() => setFields(exampleFields[mode])}
          onReset={() => {
            setFields(emptyFields)
            setDirection("increase")
          }}
        >
          <div className="space-y-4">
            {mode === "of" || mode === "whatPercent" ? (
              <>
                <NumberField
                  label={t(
                    mode === "of"
                      ? "percent.fieldPercentX"
                      : "percent.fieldNumberX"
                  )}
                  value={fields.x}
                  unit={mode === "of" ? "%" : undefined}
                  error={fieldError(fields.x)}
                  onValueChange={(value) => setField("x", value)}
                />
                <NumberField
                  label={t("percent.fieldY")}
                  value={fields.y}
                  error={fieldError(fields.y)}
                  onValueChange={(value) => setField("y", value)}
                />
              </>
            ) : mode === "change" ? (
              <>
                <NumberField
                  label={t("percent.fieldA")}
                  value={fields.a}
                  error={fieldError(fields.a)}
                  onValueChange={(value) => setField("a", value)}
                />
                <NumberField
                  label={t("percent.fieldB")}
                  value={fields.b}
                  error={fieldError(fields.b)}
                  onValueChange={(value) => setField("b", value)}
                />
              </>
            ) : mode === "adjust" ? (
              <>
                <SegmentedControl
                  label={t("percent.direction")}
                  value={direction}
                  size="sm"
                  options={[
                    { id: "increase", label: t("percent.increase"), icon: ArrowUp },
                    { id: "decrease", label: t("percent.decrease"), icon: ArrowDown },
                  ]}
                  onChange={setDirection}
                />
                <NumberField
                  label={t("percent.fieldNumber")}
                  value={fields.value}
                  error={fieldError(fields.value)}
                  onValueChange={(value) => setField("value", value)}
                />
                <NumberField
                  label={t("percent.fieldPercent")}
                  value={fields.percent}
                  unit="%"
                  error={fieldError(fields.percent)}
                  onValueChange={(value) => setField("percent", value)}
                />
              </>
            ) : (
              <>
                <NumberField
                  label={t("percent.fieldNumberX")}
                  value={fields.x}
                  error={fieldError(fields.x)}
                  onValueChange={(value) => setField("x", value)}
                />
                <NumberField
                  label={t("percent.fieldPercent")}
                  value={fields.percent}
                  unit="%"
                  error={fieldError(fields.percent)}
                  onValueChange={(value) => setField("percent", value)}
                />
              </>
            )}
          </div>
        </InputCard>
      }
      result={
        <>
          <ResultCard
            label={label}
            primary={primary}
            plainText={plainText}
            chips={chips}
            indicator={indicator}
            countValue={countValue}
            formatCount={formatCount}
            error={
              computed.kind === "error" ? errorText(computed.error) : undefined
            }
            empty={computed.kind === "empty"}
            emptyMessage={t("calc.empty")}
            emptyIcon={Percent}
          />
          <div className="mt-4">
            <StepsPanel steps={steps} />
          </div>
        </>
      }
    />
  )
}

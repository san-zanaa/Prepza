"use client"

import { useId, useMemo, useState, type ReactNode } from "react"
import { ArrowLeftRight, Divide } from "lucide-react"

import { CalcShell, type SegmentOption } from "@/components/tools/calc-kit/CalcShell"
import { InputCard, NumberField } from "@/components/tools/calc-kit/InputCard"
import {
  ResultCard,
  type ResultChip,
} from "@/components/tools/calc-kit/ResultCard"
import { StepsPanel, type CalcStep } from "@/components/tools/calc-kit/StepsPanel"
import { localizeDecimal } from "@/components/tools/calc-kit/format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import {
  emptyFraction,
  evaluateFractions,
  parseFraction,
  type FractionFieldName,
  type FractionOperand,
  type FractionOperation,
  type ParsedFraction,
} from "@/lib/fraction-calculator"
import { cn } from "@/lib/utils"
import type { Language } from "@/types"

const tool = getTool("fraction-calculator")

const operationSymbol: Record<FractionOperation, string> = {
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
}

/** Renders "5/6" as a stacked textbook fraction; other text stays inline. */
function fractionGlyph(text: string, language: Language): ReactNode {
  const parts = text.split("/")
  if (parts.length !== 2) return localizeDecimal(text, language)
  return (
    <span className="inline-flex flex-col items-center gap-1 align-middle leading-none">
      <span>{localizeDecimal(parts[0], language)}</span>
      <span className="h-0.5 w-16 rounded-full bg-current" aria-hidden />
      <span>{localizeDecimal(parts[1], language)}</span>
    </span>
  )
}

export function FractionCalculatorTool() {
  const { t, language } = useTranslations()
  const [operation, setOperation] = useState<FractionOperation>("add")
  const [left, setLeft] = useState<FractionOperand>(emptyFraction)
  const [right, setRight] = useState<FractionOperand>(emptyFraction)

  const leftParsed = useMemo(() => parseFraction(left), [left])
  const rightParsed = useMemo(() => parseFraction(right), [right])
  const outcome = useMemo(
    () => evaluateFractions(left, right, operation),
    [left, right, operation]
  )

  const modes: SegmentOption<FractionOperation>[] = [
    { id: "add", label: `${operationSymbol.add} ${t("fraction.add")}` },
    {
      id: "subtract",
      label: `${operationSymbol.subtract} ${t("fraction.subtract")}`,
    },
    {
      id: "multiply",
      label: `${operationSymbol.multiply} ${t("fraction.multiply")}`,
    },
    { id: "divide", label: `${operationSymbol.divide} ${t("fraction.divide")}` },
  ]

  const localize = (text: string) => localizeDecimal(text, language)

  function fieldError(
    parsed: ParsedFraction,
    field: FractionFieldName
  ): string | undefined {
    if (parsed.state !== "error" || parsed.field !== field) return undefined
    return parsed.error === "denominatorZero"
      ? t("fraction.errorDenominator")
      : t("calc.invalidNumber")
  }

  const error =
    outcome.state === "error"
      ? outcome.error === "denominatorZero"
        ? t("fraction.errorDenominator")
        : outcome.error === "divideByZero"
          ? t("calculator.divideByZero")
          : t("calc.invalidNumber")
      : undefined

  const ok = outcome.state === "ok"
  const primary = ok ? fractionGlyph(outcome.fraction, language) : ""
  const chips: ResultChip[] = ok
    ? [
        {
          id: "mixed",
          text: t("fraction.chipMixed").replace("{value}", localize(outcome.mixed)),
        },
        {
          id: "decimal",
          text: t("fraction.chipDecimal").replace(
            "{value}",
            localize(outcome.decimal)
          ),
        },
        ...(outcome.percent
          ? [
              {
                id: "percent",
                text: t("fraction.chipPercent").replace(
                  "{value}",
                  localize(outcome.percent)
                ),
              },
            ]
          : []),
      ]
    : []

  const steps: CalcStep[] = ok
    ? outcome.steps.map((formula, index) => ({
        id: String(index),
        formula: localize(formula),
      }))
    : []

  const plainText = ok
    ? [outcome.fraction, ...chips.map((chip) => chip.text)].join("\n")
    : ""

  const countValue =
    ok && !outcome.fraction.includes("/")
      ? Number(outcome.fraction)
      : undefined

  function setOperand(
    side: "left" | "right",
    patch: Partial<FractionOperand>
  ) {
    const update = (current: FractionOperand): FractionOperand => ({
      ...current,
      ...patch,
    })
    if (side === "left") setLeft(update)
    else setRight(update)
  }

  return (
    <CalcShell<FractionOperation>
      icon={tool.icon}
      title={tool.name[language]}
      description={tool.description[language]}
      modeLabel={t("fraction.operation")}
      mode={operation}
      modes={modes}
      onModeChange={setOperation}
      input={
        <InputCard
          onExample={() => {
            setLeft({ sign: 1, whole: "", numerator: "1", denominator: "2" })
            setRight({ sign: 1, whole: "", numerator: "1", denominator: "3" })
            setOperation("add")
          }}
          onReset={() => {
            setLeft(emptyFraction())
            setRight(emptyFraction())
            setOperation("add")
          }}
        >
          <div className="space-y-4">
            <OperandEditor
              legend={t("fraction.first")}
              operand={left}
              parsed={leftParsed}
              fieldError={fieldError}
              onChange={(patch) => setOperand("left", patch)}
              signLabel={t("fraction.signToggle")}
              wholeLabel={t("fraction.whole")}
              numeratorLabel={t("fraction.numerator")}
              denominatorLabel={t("fraction.denominator")}
            />

            <div className="flex items-center justify-center gap-2">
              <span
                aria-hidden
                className="text-lg font-semibold text-muted-foreground"
              >
                {operationSymbol[operation]}
              </span>
              <Button
                type="button"
                variant="outline"
                aria-label={t("fraction.swap")}
                title={t("fraction.swap")}
                onClick={() => {
                  setLeft(right)
                  setRight(left)
                }}
              >
                <ArrowLeftRight className="size-4" aria-hidden />
                {t("fraction.swap")}
              </Button>
            </div>

            <OperandEditor
              legend={t("fraction.second")}
              operand={right}
              parsed={rightParsed}
              fieldError={fieldError}
              onChange={(patch) => setOperand("right", patch)}
              signLabel={t("fraction.signToggle")}
              wholeLabel={t("fraction.whole")}
              numeratorLabel={t("fraction.numerator")}
              denominatorLabel={t("fraction.denominator")}
            />
          </div>
        </InputCard>
      }
      result={
        <>
          <ResultCard
            label={t("calc.result")}
            primary={primary}
            plainText={plainText}
            chips={chips}
            error={error}
            empty={outcome.state === "empty"}
            emptyMessage={t("calc.empty")}
            emptyIcon={Divide}
            countValue={countValue}
          />
          <div className="mt-4">
            <StepsPanel steps={steps} />
          </div>
        </>
      }
    />
  )
}

type OperandEditorProps = {
  legend: string
  operand: FractionOperand
  parsed: ParsedFraction
  signLabel: string
  wholeLabel: string
  numeratorLabel: string
  denominatorLabel: string
  fieldError: (parsed: ParsedFraction, field: FractionFieldName) => string | undefined
  onChange: (patch: Partial<FractionOperand>) => void
}

function OperandEditor({
  legend,
  operand,
  parsed,
  signLabel,
  wholeLabel,
  numeratorLabel,
  denominatorLabel,
  fieldError,
  onChange,
}: OperandEditorProps) {
  const baseId = useId()
  const numeratorId = `${baseId}-numerator`
  const denominatorId = `${baseId}-denominator`
  const negative = operand.sign === -1

  return (
    <fieldset className="min-w-0 space-y-3 rounded-xl border border-border p-3">
      <legend className="px-1 text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <span className="block text-sm font-medium" aria-hidden>
            {signLabel}
          </span>
          <button
            type="button"
            aria-pressed={negative}
            aria-label={signLabel}
            title={signLabel}
            onClick={() => onChange({ sign: negative ? 1 : -1 })}
            className={cn(
              "grid h-12 w-12 shrink-0 place-items-center rounded-xl border text-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary",
              negative
                ? "border-destructive bg-destructive/10 text-destructive"
                : "border-border bg-surface text-foreground hover:border-primary"
            )}
          >
            {negative ? "−" : "+"}
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <NumberField
            label={wholeLabel}
            value={operand.whole}
            onValueChange={(value) => onChange({ whole: value })}
            error={fieldError(parsed, "whole")}
          />
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <label htmlFor={numeratorId} className="block text-sm font-medium">
            {numeratorLabel}
          </label>
          <Input
            id={numeratorId}
            value={operand.numerator}
            inputMode="decimal"
            aria-invalid={fieldError(parsed, "numerator") ? true : undefined}
            onChange={(event) =>
              onChange({ numerator: event.currentTarget.value })
            }
            className="h-12 w-24 rounded-xl text-center text-base"
          />
          <span className="h-0.5 w-24 rounded-full bg-foreground" aria-hidden />
          <label htmlFor={denominatorId} className="block text-sm font-medium">
            {denominatorLabel}
          </label>
          <Input
            id={denominatorId}
            value={operand.denominator}
            inputMode="decimal"
            aria-invalid={
              fieldError(parsed, "denominator") ? true : undefined
            }
            onChange={(event) =>
              onChange({ denominator: event.currentTarget.value })
            }
            className="h-12 w-24 rounded-xl text-center text-base"
          />
        </div>
      </div>
      {fieldError(parsed, "whole") ? (
        <p className="text-sm text-destructive">
          {fieldError(parsed, "whole")}
        </p>
      ) : null}
      {fieldError(parsed, "numerator") ? (
        <p className="text-sm text-destructive">
          {fieldError(parsed, "numerator")}
        </p>
      ) : null}
      {fieldError(parsed, "denominator") ? (
        <p className="text-sm text-destructive">
          {fieldError(parsed, "denominator")}
        </p>
      ) : null}
    </fieldset>
  )
}

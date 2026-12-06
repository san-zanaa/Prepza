"use client"

import { useMemo, useState, type ReactNode } from "react"
import { Plus, Scale, Trash2 } from "lucide-react"

import { CalcShell, type SegmentOption } from "@/components/tools/calc-kit/CalcShell"
import { InputCard, NumberField } from "@/components/tools/calc-kit/InputCard"
import {
  ResultCard,
  type ResultChip,
} from "@/components/tools/calc-kit/ResultCard"
import { StepsPanel, type CalcStep } from "@/components/tools/calc-kit/StepsPanel"
import { localizeDecimal } from "@/components/tools/calc-kit/format"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getTool } from "@/data/tools"
import {
  compareRatio,
  divideAmountByRatio,
  equivalentRatio,
  simplifyRatio,
  validateRatioField,
  type RatioError,
  type RatioMode,
} from "@/lib/ratio-calculator"
import { cn } from "@/lib/utils"

const tool = getTool("ratio-calculator")

const MIN_TERMS = 2
const MAX_TERMS = 8

type Pair = { first: string; second: string }

const emptyPair: Pair = { first: "", second: "" }
const emptyTerms = (): string[] => Array.from({ length: MIN_TERMS }, () => "")

const SHARE_COLORS = [
  "bg-chart-2",
  "bg-chart-4",
  "bg-chart-3",
  "bg-chart-5",
  "bg-primary",
]

export function RatioCalculatorTool() {
  const { t, language } = useTranslations()
  const [mode, setMode] = useState<RatioMode>("simplify")
  const [terms, setTerms] = useState<string[]>(emptyTerms)
  const [multiplier, setMultiplier] = useState("")
  const [amount, setAmount] = useState("")
  const [left, setLeft] = useState<Pair>(emptyPair)
  const [right, setRight] = useState<Pair>(emptyPair)

  const simplify = useMemo(
    () => (mode === "simplify" ? simplifyRatio(terms) : null),
    [mode, terms]
  )
  const equivalent = useMemo(
    () => (mode === "equivalent" ? equivalentRatio(terms, multiplier) : null),
    [mode, terms, multiplier]
  )
  const compare = useMemo(
    () =>
      mode === "compare"
        ? compareRatio(left.first, left.second, right.first, right.second)
        : null,
    [mode, left, right]
  )
  const divide = useMemo(
    () => (mode === "divide" ? divideAmountByRatio(amount, terms) : null),
    [mode, amount, terms]
  )

  const modes: SegmentOption<RatioMode>[] = [
    { id: "simplify", label: t("ratio.modeSimplify") },
    { id: "equivalent", label: t("ratio.modeEquivalent") },
    { id: "compare", label: t("ratio.modeCompare") },
    { id: "divide", label: t("ratio.modeDivide") },
  ]

  const localize = (text: string) => localizeDecimal(text, language)

  function errorText(error: RatioError): string {
    switch (error) {
      case "negative":
        return t("ratio.errorNegative")
      case "allZero":
        return t("ratio.errorAllZero")
      case "zeroTerm":
        return t("ratio.errorZeroTerm")
      case "zeroMultiplier":
        return t("ratio.errorZeroMultiplier")
      case "zeroAmount":
        return t("ratio.errorZeroAmount")
      default:
        return t("calc.invalidNumber")
    }
  }

  function fieldError(
    value: string,
    zeroError?: "zeroTerm" | "zeroMultiplier" | "zeroAmount"
  ): string | undefined {
    const err = validateRatioField(value, zeroError)
    return err ? errorText(err) : undefined
  }

  const outcome =
    mode === "simplify"
      ? simplify
      : mode === "equivalent"
        ? equivalent
        : mode === "compare"
          ? compare
          : divide

  const isOk = outcome?.state === "ok"
  const isError = outcome?.state === "error"
  const isEmpty = !outcome || outcome.state === "empty"

  let primary = ""
  let indicator: ReactNode = undefined
  const chips: ResultChip[] = []
  const steps: CalcStep[] = []

  if (mode === "simplify" && simplify?.state === "ok") {
    primary = localize(simplify.terms.join(":"))
    chips.push({
      id: "gcd",
      text: t("ratio.gcd").replace("{value}", localize(simplify.gcd)),
    })
    simplify.shares.forEach((share, index) => {
      chips.push({
        id: `share-${index}`,
        text: t("ratio.shareLabel")
          .replace("{n}", localizeNumber(index + 1, language))
          .replace("{value}", `${localize(share)}%`),
      })
    })
    if (simplify.scaleFactor !== "1") {
      steps.push({
        id: "scale",
        formula: t("ratio.stepScale")
          .replace("{factor}", localize(simplify.scaleFactor))
          .replace("{original}", localize(simplify.originalTerms.join(" : ")))
          .replace("{scaled}", localize(simplify.scaledTerms.join(" : "))),
      })
    }
    steps.push({
      id: "gcd",
      formula: t("ratio.stepGcd")
        .replace("{terms}", localize(simplify.scaledTerms.join(", ")))
        .replace("{gcd}", localize(simplify.gcd)),
    })
    steps.push({
      id: "divide",
      formula: t("ratio.stepSimplifyDivide")
        .replace(
          "{divisions}",
          localize(
            simplify.scaledTerms
              .map((term) => `${term} ÷ ${simplify.gcd}`)
              .join(" : ")
          )
        )
        .replace("{result}", localize(simplify.terms.join(" : "))),
    })
  } else if (mode === "equivalent" && equivalent?.state === "ok") {
    primary = localize(equivalent.terms.join(":"))
    chips.push({
      id: "multiplier",
      text: t("ratio.chipMultiplier").replace(
        "{value}",
        localize(equivalent.multiplier)
      ),
    })
    if (equivalent.simplified) {
      chips.push({
        id: "simplified",
        text: t("ratio.chipSimplified").replace(
          "{value}",
          localize(equivalent.simplified.join(":"))
        ),
      })
    }
    steps.push({
      id: "original",
      formula: t("ratio.stepOriginal").replace(
        "{ratio}",
        localize(equivalent.originalTerms.join(" : "))
      ),
    })
    steps.push({
      id: "multiply",
      formula: t("ratio.stepMultiply")
        .replace("{multiplier}", localize(equivalent.multiplier))
        .replace(
          "{expressions}",
          localize(
            equivalent.originalTerms
              .map((term) => `(${term} × ${equivalent.multiplier})`)
              .join(" : ")
          )
        ),
    })
    steps.push({
      id: "result",
      formula: t("ratio.stepEquivalentResult").replace(
        "{result}",
        localize(equivalent.terms.join(" : "))
      ),
    })
  } else if (mode === "compare" && compare?.state === "ok") {
    primary =
      compare.relation === "equal"
        ? t("ratio.equal")
        : compare.relation === "greater"
          ? t("ratio.firstGreater")
          : t("ratio.firstSmaller")
    indicator = (
      <span
        className={cn(
          "flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold tabular-nums",
          compare.relation === "greater"
            ? "bg-positive/10 text-positive"
            : compare.relation === "smaller"
              ? "bg-accent text-accent-foreground"
              : "bg-muted text-muted-foreground"
        )}
      >
        {localize(compare.firstRatio)} {compare.symbol}{" "}
        {localize(compare.secondRatio)}
      </span>
    )
    chips.push(
      {
        id: "first-value",
        text: t("ratio.firstValue").replace(
          "{value}",
          localize(compare.firstValue)
        ),
      },
      {
        id: "second-value",
        text: t("ratio.secondValue").replace(
          "{value}",
          localize(compare.secondValue)
        ),
      },
      {
        id: "cross-check",
        text: t("ratio.crossCheck")
          .replace("{left}", localize(compare.crossFirst))
          .replace("{symbol}", compare.symbol)
          .replace("{right}", localize(compare.crossSecond)),
      }
    )
    steps.push(
      {
        id: "values",
        formula: t("ratio.stepCompareValues")
          .replace("{a}", localize(compare.a))
          .replace("{b}", localize(compare.b))
          .replace("{firstVal}", localize(compare.firstValue))
          .replace("{c}", localize(compare.c))
          .replace("{d}", localize(compare.d))
          .replace("{secondVal}", localize(compare.secondValue)),
      },
      {
        id: "cross",
        formula: t("ratio.stepCompareCross")
          .replace("{a}", localize(compare.a))
          .replace("{d}", localize(compare.d))
          .replace("{crossFirst}", localize(compare.crossFirst))
          .replace("{c}", localize(compare.c))
          .replace("{b}", localize(compare.b))
          .replace("{crossSecond}", localize(compare.crossSecond)),
      },
      {
        id: "conclusion",
        formula: t("ratio.stepCompareConclusion")
          .replace("{crossFirst}", localize(compare.crossFirst))
          .replace("{symbol}", compare.symbol)
          .replace("{crossSecond}", localize(compare.crossSecond))
          .replace("{firstRatio}", localize(compare.firstRatio))
          .replace("{secondRatio}", localize(compare.secondRatio)),
      }
    )
  } else if (mode === "divide" && divide?.state === "ok") {
    primary = localize(divide.shares.map((item) => item.share).join(" : "))
    chips.push(
      {
        id: "total-parts",
        text: t("ratio.chipTotalParts").replace(
          "{value}",
          localize(divide.totalParts)
        ),
      },
      {
        id: "one-part",
        text: t("ratio.chipOnePart").replace(
          "{value}",
          localize(divide.unitValue)
        ),
      }
    )
    divide.shares.forEach((item, index) => {
      chips.push({
        id: `divide-share-${index}`,
        text: t("ratio.divideShareChip")
          .replace("{n}", localizeNumber(index + 1, language))
          .replace("{share}", localize(item.share))
          .replace("{percent}", localize(item.percent)),
      })
    })
    steps.push(
      {
        id: "total-parts",
        formula: t("ratio.stepDivideTotal")
          .replace(
            "{terms}",
            localize(divide.shares.map((item) => item.term).join(" + "))
          )
          .replace("{total}", localize(divide.totalParts)),
      },
      {
        id: "unit-value",
        formula: t("ratio.stepDivideUnit")
          .replace("{amount}", localize(divide.amount))
          .replace("{total}", localize(divide.totalParts))
          .replace("{unit}", localize(divide.unitValue)),
      }
    )
    divide.shares.forEach((item, index) => {
      steps.push({
        id: `part-${index}`,
        formula: t("ratio.stepDividePart")
          .replace("{n}", localizeNumber(index + 1, language))
          .replace("{term}", localize(item.term))
          .replace("{unit}", localize(divide.unitValue))
          .replace("{share}", localize(item.share)),
      })
    })
  }

  const plainText = [primary, ...chips.map((chip) => chip.text)].join("\n")

  function setTerm(index: number, value: string) {
    setTerms((current) =>
      current.map((term, position) => (position === index ? value : term))
    )
  }

  function removeTerm(index: number) {
    setTerms((current) =>
      current.length <= MIN_TERMS
        ? current
        : current.filter((_, position) => position !== index)
    )
  }

  function addTerm() {
    setTerms((current) =>
      current.length >= MAX_TERMS ? current : [...current, ""]
    )
  }

  function handleExample() {
    if (mode === "simplify") {
      setTerms(["12", "18"])
    } else if (mode === "equivalent") {
      setTerms(["2", "3"])
      setMultiplier("3")
    } else if (mode === "compare") {
      setLeft({ first: "3", second: "4" })
      setRight({ first: "2", second: "3" })
    } else {
      setAmount("1000")
      setTerms(["2", "3"])
    }
  }

  function handleReset() {
    if (mode === "simplify") {
      setTerms(emptyTerms())
    } else if (mode === "equivalent") {
      setTerms(emptyTerms())
      setMultiplier("")
    } else if (mode === "compare") {
      setLeft(emptyPair)
      setRight(emptyPair)
    } else {
      setAmount("")
      setTerms(emptyTerms())
    }
  }

  const resultLabel =
    mode === "simplify"
      ? t("ratio.labelSimplified")
      : mode === "equivalent"
        ? t("ratio.labelEquivalent")
        : mode === "compare"
          ? t("ratio.labelCompare")
          : t("ratio.labelDivide")

  return (
    <CalcShell<RatioMode>
      icon={tool.icon}
      title={tool.name[language]}
      description={tool.description[language]}
      modeLabel={t("calc.mode")}
      mode={mode}
      modes={modes}
      onModeChange={setMode}
      input={
        <InputCard onExample={handleExample} onReset={handleReset}>
          {mode === "compare" ? (
            <div className="space-y-4">
              <RatioPair
                legend={t("ratio.first")}
                firstLabel={t("ratio.varA")}
                secondLabel={t("ratio.varB")}
                pair={left}
                firstError={fieldError(left.first)}
                secondError={fieldError(left.second, "zeroTerm")}
                onChangeFirst={(value) =>
                  setLeft((current) => ({ ...current, first: value }))
                }
                onChangeSecond={(value) =>
                  setLeft((current) => ({ ...current, second: value }))
                }
              />
              <RatioPair
                legend={t("ratio.second")}
                firstLabel={t("ratio.varC")}
                secondLabel={t("ratio.varD")}
                pair={right}
                firstError={fieldError(right.first)}
                secondError={fieldError(right.second, "zeroTerm")}
                onChangeFirst={(value) =>
                  setRight((current) => ({ ...current, first: value }))
                }
                onChangeSecond={(value) =>
                  setRight((current) => ({ ...current, second: value }))
                }
              />
            </div>
          ) : (
            <div className="space-y-4">
              {mode === "divide" ? (
                <NumberField
                  label={t("ratio.amountLabel")}
                  value={amount}
                  placeholder="1000"
                  error={fieldError(amount, "zeroAmount")}
                  onValueChange={setAmount}
                />
              ) : null}

              <RatioTermsEditor
                terms={terms}
                language={language}
                termLabelTemplate={t("ratio.termLabel")}
                addLabel={t("ratio.addTerm")}
                removeLabelTemplate={t("ratio.removeTermItem")}
                getError={(term) => fieldError(term)}
                onChangeTerm={setTerm}
                onAddTerm={addTerm}
                onRemoveTerm={removeTerm}
              />

              {mode === "equivalent" ? (
                <NumberField
                  label={t("ratio.multiplierLabel")}
                  value={multiplier}
                  placeholder="3"
                  error={fieldError(multiplier, "zeroMultiplier")}
                  onValueChange={setMultiplier}
                />
              ) : null}
            </div>
          )}
        </InputCard>
      }
      result={
        <>
          <ResultCard
            label={resultLabel}
            primary={primary}
            plainText={plainText}
            chips={chips}
            indicator={indicator}
            error={
              isError && outcome?.state === "error"
                ? errorText(outcome.error)
                : undefined
            }
            empty={isEmpty}
            emptyMessage={t("calc.empty")}
            emptyIcon={Scale}
          />

          {isOk && mode === "simplify" && simplify?.state === "ok" ? (
            <div className="mt-4 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
              <p className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {t("ratio.barSimplify")}
              </p>
              <ShareBar
                percentages={simplify.shares.map((share) => Number(share))}
              />
            </div>
          ) : null}

          {isOk && mode === "equivalent" && equivalent?.state === "ok" ? (
            <div className="mt-4 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
              <p className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {t("ratio.moreEquivalents")}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {equivalent.multiples.map((item) => (
                  <div
                    key={item.factor}
                    className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-center"
                  >
                    <p className="text-xs font-medium text-muted-foreground">
                      ×{localize(item.factor)}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold tabular-nums">
                      {localize(item.ratio)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {isOk && mode === "compare" && compare?.state === "ok" ? (
            <div className="mt-4 space-y-3 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {t("ratio.barCompare")}
              </p>
              <CompareBar
                label={t("ratio.first")}
                value={compare.firstValue}
                other={compare.secondValue}
                color="bg-chart-4"
                localize={localize}
              />
              <CompareBar
                label={t("ratio.second")}
                value={compare.secondValue}
                other={compare.firstValue}
                color="bg-chart-5"
                localize={localize}
              />
            </div>
          ) : null}

          {isOk && mode === "divide" && divide?.state === "ok" ? (
            <div className="mt-4 space-y-3 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {t("ratio.barDivide")}
              </p>
              <ShareBar
                percentages={divide.shares.map((item) => Number(item.percent))}
              />
              <ul className="space-y-2 pt-1">
                {divide.shares.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden
                        className={cn(
                          "size-2.5 shrink-0 rounded-full",
                          SHARE_COLORS[index % SHARE_COLORS.length]
                        )}
                      />
                      <span className="font-medium">
                        {t("ratio.dividePartTitle")
                          .replace("{n}", localizeNumber(index + 1, language))
                          .replace("{term}", localize(item.term))}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">
                      {localize(item.share)}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        ({localize(item.percent)}%)
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-4">
            <StepsPanel steps={steps} />
          </div>
        </>
      }
    />
  )
}

type RatioTermsEditorProps = {
  terms: readonly string[]
  language: "en" | "bn"
  termLabelTemplate: string
  addLabel: string
  removeLabelTemplate: string
  getError: (value: string) => string | undefined
  onChangeTerm: (index: number, value: string) => void
  onAddTerm: () => void
  onRemoveTerm: (index: number) => void
}

function RatioTermsEditor({
  terms,
  language,
  termLabelTemplate,
  addLabel,
  removeLabelTemplate,
  getError,
  onChangeTerm,
  onAddTerm,
  onRemoveTerm,
}: RatioTermsEditorProps) {
  return (
    <div className="space-y-3">
      {terms.map((term, index) => {
        const label = termLabelTemplate.replace(
          "{n}",
          localizeNumber(index + 1, language)
        )
        return (
          <div key={index} className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <NumberField
                label={label}
                value={term}
                error={getError(term)}
                onValueChange={(value) => onChangeTerm(index, value)}
              />
            </div>
            {terms.length > MIN_TERMS ? (
              <button
                type="button"
                onClick={() => onRemoveTerm(index)}
                aria-label={removeLabelTemplate.replace("{label}", label)}
                title={removeLabelTemplate.replace("{label}", label)}
                className="mt-7 grid size-12 shrink-0 place-items-center rounded-xl border border-border bg-surface text-muted-foreground transition-colors hover:border-destructive hover:text-destructive focus-visible:outline-2 focus-visible:outline-primary"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            ) : null}
          </div>
        )
      })}
      <div className="pt-1">
        <button
          type="button"
          onClick={onAddTerm}
          disabled={terms.length >= MAX_TERMS}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-sm font-medium transition-colors hover:border-primary hover:text-brand focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40"
        >
          <Plus className="size-4" aria-hidden />
          {addLabel}
        </button>
      </div>
    </div>
  )
}

function ShareBar({ percentages }: { percentages: readonly number[] }) {
  return (
    <div className="flex h-4 w-full overflow-hidden rounded-full bg-muted">
      {percentages.map((width, index) => {
        if (!Number.isFinite(width) || width <= 0) return null
        return (
          <div
            key={index}
            className={cn("h-full", SHARE_COLORS[index % SHARE_COLORS.length])}
            style={{ width: `${Math.min(width, 100)}%` }}
          />
        )
      })}
    </div>
  )
}

type RatioPairProps = {
  legend: string
  firstLabel: string
  secondLabel: string
  pair: Pair
  firstError?: string
  secondError?: string
  onChangeFirst: (value: string) => void
  onChangeSecond: (value: string) => void
}

function RatioPair({
  legend,
  firstLabel,
  secondLabel,
  pair,
  firstError,
  secondError,
  onChangeFirst,
  onChangeSecond,
}: RatioPairProps) {
  return (
    <fieldset className="min-w-0 space-y-3 rounded-xl border border-border p-3">
      <legend className="px-1 text-sm font-semibold">{legend}</legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <NumberField
          label={firstLabel}
          value={pair.first}
          error={firstError}
          onValueChange={onChangeFirst}
        />
        <NumberField
          label={secondLabel}
          value={pair.second}
          error={secondError}
          onValueChange={onChangeSecond}
        />
      </div>
    </fieldset>
  )
}

type CompareBarProps = {
  label: string
  value: string
  other: string
  color: string
  localize: (text: string) => string
}

function CompareBar({ label, value, other, color, localize }: CompareBarProps) {
  const amount = Number(value)
  const otherAmount = Number(other)
  const max = Math.max(
    Number.isFinite(amount) ? amount : 0,
    Number.isFinite(otherAmount) ? otherAmount : 0
  )
  const width = max > 0 && Number.isFinite(amount) ? (amount / max) * 100 : 0
  return (
    <div>
      <p className="mb-1 flex items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>{label}</span>
        <span className="font-medium text-foreground tabular-nums">
          {localize(value)}
        </span>
      </p>
      <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full", color)}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  )
}

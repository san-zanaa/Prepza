"use client"

import { useMemo, useState, type ReactNode } from "react"
import { ArrowDown, ArrowUp, Minus, TrendingUp } from "lucide-react"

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
import {
  evaluateProfitLoss,
  findCostPrice,
  findSellingPrice,
  validateNonNegativeField,
  validateQuantityField,
  type ProfitLossBasis,
  type ProfitLossDirection,
  type ProfitLossError,
  type ProfitLossMode,
  type ProfitLossOutcomeKind,
} from "@/lib/profit-loss-calculator"
import { cn } from "@/lib/utils"

const tool = getTool("profit-loss-calculator")

export function ProfitLossCalculatorTool() {
  const { t, language } = useTranslations()
  const [mode, setMode] = useState<ProfitLossMode>("profitLoss")
  const [cp, setCp] = useState("")
  const [sp, setSp] = useState("")
  const [quantity, setQuantity] = useState("")
  const [percent, setPercent] = useState("")
  const [direction, setDirection] = useState<ProfitLossDirection>("profit")
  const [basis, setBasis] = useState<ProfitLossBasis>("cost")

  const compareOutcome = useMemo(
    () => (mode === "profitLoss" ? evaluateProfitLoss(cp, sp, quantity) : null),
    [mode, cp, sp, quantity]
  )
  const findSpOutcome = useMemo(
    () =>
      mode === "findSp"
        ? findSellingPrice(cp, percent, direction, basis)
        : null,
    [mode, cp, percent, direction, basis]
  )
  const findCpOutcome = useMemo(
    () =>
      mode === "findCp"
        ? findCostPrice(sp, percent, direction, basis)
        : null,
    [mode, sp, percent, direction, basis]
  )

  const localize = (text: string) => localizeDecimal(text, language)

  const modes: SegmentOption<ProfitLossMode>[] = [
    { id: "profitLoss", label: t("profitLoss.modeCompare") },
    { id: "findSp", label: t("profitLoss.modeFindSp") },
    { id: "findCp", label: t("profitLoss.modeFindCp") },
  ]

  function errorText(error: ProfitLossError): string {
    switch (error) {
      case "negative":
        return t("profitLoss.errorNegative")
      case "cpZero":
        return t("profitLoss.errorCpZero")
      case "invalidQuantity":
        return t("profitLoss.errorQty")
      case "lossOver100":
        return t("profitLoss.errorCostLossOver100")
      case "loss100OrMore":
        return t("profitLoss.errorCostLoss100OrMore")
      case "profit100OrMore":
        return t("profitLoss.errorSellingProfit100OrMore")
      default:
        return t("calc.invalidNumber")
    }
  }

  function nonNegativeError(
    value: string,
    zeroError?: "cpZero"
  ): string | undefined {
    const err = validateNonNegativeField(value, zeroError)
    return err ? errorText(err) : undefined
  }

  function quantityError(): string | undefined {
    const err = validateQuantityField(quantity)
    return err ? errorText(err) : undefined
  }

  const activeOutcome =
    mode === "profitLoss"
      ? compareOutcome
      : mode === "findSp"
        ? findSpOutcome
        : findCpOutcome

  const isOk = activeOutcome?.state === "ok"
  const isError = activeOutcome?.state === "error"
  const isEmpty = !activeOutcome || activeOutcome.state === "empty"

  function renderBadge(kind: ProfitLossOutcomeKind): ReactNode {
    return (
      <span
        className={cn(
          "flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold",
          kind === "profit"
            ? "bg-positive/10 text-positive"
            : kind === "loss"
              ? "bg-destructive/10 text-destructive"
              : "bg-muted text-muted-foreground"
        )}
      >
        {kind === "profit" ? (
          <ArrowUp className="size-4" aria-hidden />
        ) : kind === "loss" ? (
          <ArrowDown className="size-4" aria-hidden />
        ) : (
          <Minus className="size-4" aria-hidden />
        )}
        {kind === "profit"
          ? t("profitLoss.badgeProfit")
          : kind === "loss"
            ? t("profitLoss.badgeLoss")
            : t("profitLoss.badgeBreakeven")}
      </span>
    )
  }

  let primary = ""
  let countValue: number | undefined = undefined
  let indicator: ReactNode = undefined
  const chips: ResultChip[] = []
  const steps: CalcStep[] = []

  if (mode === "profitLoss" && compareOutcome?.state === "ok") {
    indicator = renderBadge(compareOutcome.kind)
    if (compareOutcome.kind === "breakeven") {
      primary = t("profitLoss.noProfitNoLoss")
    } else {
      primary = localize(compareOutcome.amountPerUnit)
      const numeric = Number(compareOutcome.amountPerUnit)
      if (Number.isFinite(numeric)) countValue = numeric
    }

    if (Number(compareOutcome.quantity) > 1) {
      chips.push(
        {
          id: "per-unit",
          text: t("profitLoss.chipPerUnit").replace(
            "{value}",
            localize(compareOutcome.amountPerUnit)
          ),
        },
        {
          id: "total",
          text: t("profitLoss.chipTotal")
            .replace("{qty}", localize(compareOutcome.quantity))
            .replace("{value}", localize(compareOutcome.totalAmount)),
        }
      )
    }

    const costPctKey =
      compareOutcome.kind === "profit"
        ? "profitLoss.chipProfitPct"
        : compareOutcome.kind === "loss"
          ? "profitLoss.chipLossPct"
          : "profitLoss.chipBreakevenPct"
    chips.push({
      id: "cost-pct",
      text: t(costPctKey).replace(
        "{value}",
        `${localize(compareOutcome.percentOnCost)}%`
      ),
    })

    const marginKey =
      compareOutcome.kind === "profit"
        ? "profitLoss.chipProfitMargin"
        : compareOutcome.kind === "loss"
          ? "profitLoss.chipLossMargin"
          : "profitLoss.chipBreakevenMargin"
    chips.push({
      id: "margin-pct",
      text: t(marginKey).replace(
        "{value}",
        compareOutcome.marginOnSelling === null
          ? t("profitLoss.notDefined")
          : `${localize(compareOutcome.marginOnSelling)}%`
      ),
    })

    compareOutcome.steps.forEach((formula, index) => {
      steps.push({ id: String(index), formula: localize(formula) })
    })
  } else if (
    (mode === "findSp" || mode === "findCp") &&
    activeOutcome?.state === "ok" &&
    "price" in activeOutcome
  ) {
    indicator = renderBadge(activeOutcome.kind)
    primary = localize(activeOutcome.price)
    const numeric = Number(activeOutcome.price)
    if (Number.isFinite(numeric)) countValue = numeric

    const amountKey =
      activeOutcome.kind === "profit"
        ? "profitLoss.chipProfitAmount"
        : activeOutcome.kind === "loss"
          ? "profitLoss.chipLossAmount"
          : "profitLoss.chipNoChange"
    chips.push({
      id: "amount",
      text: t(amountKey).replace("{value}", localize(activeOutcome.amount)),
    })

    activeOutcome.steps.forEach((formula, index) => {
      steps.push({ id: String(index), formula: localize(formula) })
    })
  }

  const plainText = [primary, ...chips.map((chip) => chip.text)].join("\n")

  function handleExample() {
    if (mode === "profitLoss") {
      setCp("100")
      setSp("120")
      setQuantity("")
    } else if (mode === "findSp") {
      setCp("80")
      setPercent("25")
      setDirection("profit")
      setBasis("cost")
    } else {
      setSp("120")
      setPercent("20")
      setDirection("profit")
      setBasis("cost")
    }
  }

  function handleReset() {
    setCp("")
    setSp("")
    setQuantity("")
    setPercent("")
    setDirection("profit")
    setBasis("cost")
  }

  const resultLabel =
    mode === "profitLoss"
      ? t("profitLoss.labelResult")
      : mode === "findSp"
        ? t("profitLoss.labelSp")
        : t("profitLoss.labelCp")

  return (
    <CalcShell<ProfitLossMode>
      icon={tool.icon}
      title={tool.name[language]}
      description={tool.description[language]}
      modeLabel={t("calc.mode")}
      mode={mode}
      modes={modes}
      onModeChange={setMode}
      input={
        <InputCard onExample={handleExample} onReset={handleReset}>
          <div className="space-y-4">
            {mode === "profitLoss" ? (
              <>
                <NumberField
                  label={t("profitLoss.fieldCp")}
                  value={cp}
                  placeholder="100"
                  error={nonNegativeError(cp, "cpZero")}
                  onValueChange={setCp}
                />
                <NumberField
                  label={t("profitLoss.fieldSp")}
                  value={sp}
                  placeholder="120"
                  error={nonNegativeError(sp)}
                  onValueChange={setSp}
                />
                <NumberField
                  label={t("profitLoss.fieldQty")}
                  value={quantity}
                  placeholder="1"
                  hint={t("profitLoss.fieldQtyHint")}
                  error={quantityError()}
                  onValueChange={setQuantity}
                />
              </>
            ) : (
              <>
                <SegmentedControl<ProfitLossDirection>
                  label={t("profitLoss.outcomeType")}
                  value={direction}
                  size="sm"
                  options={[
                    {
                      id: "profit",
                      label: t("profitLoss.profit"),
                      icon: ArrowUp,
                    },
                    {
                      id: "loss",
                      label: t("profitLoss.loss"),
                      icon: ArrowDown,
                    },
                  ]}
                  onChange={setDirection}
                />
                <SegmentedControl<ProfitLossBasis>
                  label={t("profitLoss.basis")}
                  value={basis}
                  size="sm"
                  options={[
                    { id: "cost", label: t("profitLoss.basisCost") },
                    { id: "selling", label: t("profitLoss.basisSelling") },
                  ]}
                  onChange={setBasis}
                />
                <NumberField
                  label={
                    mode === "findSp"
                      ? t("profitLoss.fieldCp")
                      : t("profitLoss.fieldSp")
                  }
                  value={mode === "findSp" ? cp : sp}
                  placeholder={mode === "findSp" ? "80" : "120"}
                  error={nonNegativeError(mode === "findSp" ? cp : sp)}
                  onValueChange={mode === "findSp" ? setCp : setSp}
                />
                <NumberField
                  label={t("profitLoss.fieldPercent")}
                  value={percent}
                  unit="%"
                  placeholder="20"
                  error={nonNegativeError(percent)}
                  onValueChange={setPercent}
                />
              </>
            )}
          </div>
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
            countValue={countValue}
            formatCount={(value) => localize(formatRounded(value))}
            error={
              isError && activeOutcome?.state === "error"
                ? errorText(activeOutcome.error)
                : undefined
            }
            empty={isEmpty}
            emptyMessage={t("calc.empty")}
            emptyIcon={TrendingUp}
          />

          {isOk && mode === "profitLoss" && compareOutcome?.state === "ok" ? (
            <CostSellingBars
              title={t("profitLoss.chartTitle")}
              cpLabel={t("profitLoss.chartCp")}
              spLabel={t("profitLoss.chartSp")}
              cpValue={compareOutcome.cp}
              spValue={compareOutcome.sp}
              kind={compareOutcome.kind}
              localize={localize}
            />
          ) : null}

          <div className="mt-4">
            <StepsPanel steps={steps} />
          </div>
        </>
      }
    />
  )
}

type CostSellingBarsProps = {
  title: string
  cpLabel: string
  spLabel: string
  cpValue: string
  spValue: string
  kind: ProfitLossOutcomeKind
  localize: (text: string) => string
}

function CostSellingBars({
  title,
  cpLabel,
  spLabel,
  cpValue,
  spValue,
  kind,
  localize,
}: CostSellingBarsProps) {
  const cpNum = Number(cpValue)
  const spNum = Number(spValue)
  const max = Math.max(
    Number.isFinite(cpNum) ? cpNum : 0,
    Number.isFinite(spNum) ? spNum : 0
  )

  const cpBase =
    max > 0 && Number.isFinite(cpNum)
      ? ((kind === "loss" ? spNum : cpNum) / max) * 100
      : 0
  const cpLossDiff =
    kind === "loss" && max > 0 && Number.isFinite(cpNum) && Number.isFinite(spNum)
      ? ((cpNum - spNum) / max) * 100
      : 0

  const spBase =
    max > 0 && Number.isFinite(spNum)
      ? ((kind === "profit" ? cpNum : spNum) / max) * 100
      : 0
  const spProfitDiff =
    kind === "profit" && max > 0 && Number.isFinite(cpNum) && Number.isFinite(spNum)
      ? ((spNum - cpNum) / max) * 100
      : 0

  return (
    <div className="mt-4 space-y-3 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
      <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </p>
      <div>
        <p className="mb-1 flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>{cpLabel}</span>
          <span className="font-medium text-foreground tabular-nums">
            {localize(cpValue)}
          </span>
        </p>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-chart-4" style={{ width: `${cpBase}%` }} />
          {cpLossDiff > 0 ? (
            <div
              className="h-full bg-destructive"
              style={{ width: `${cpLossDiff}%` }}
            />
          ) : null}
        </div>
      </div>

      <div>
        <p className="mb-1 flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>{spLabel}</span>
          <span className="font-medium text-foreground tabular-nums">
            {localize(spValue)}
          </span>
        </p>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-chart-4" style={{ width: `${spBase}%` }} />
          {spProfitDiff > 0 ? (
            <div
              className="h-full bg-positive"
              style={{ width: `${spProfitDiff}%` }}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}

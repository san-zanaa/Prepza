"use client"

import { useMemo, useState } from "react"
import { ArrowDownUp, Check, Copy, Eraser, Ruler } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { type TranslationKey } from "@/data/translations"
import {
  convertUnitValue,
  conversionRatio,
  formatUnitValue,
  getUnit,
  getUnitCategory,
  temperatureFormula,
  unitCategories,
  unitQuickPairs,
  type UnitCategoryId,
} from "@/lib/unit-converter"

export function UnitConverterTool() {
  const { t, language } = useTranslations()
  const [categoryId, setCategoryId] = useState<UnitCategoryId>("length")
  const [fromId, setFromId] = useState("meter")
  const [toId, setToId] = useState("kilometer")
  const [input, setInput] = useState("1")
  const [precision, setPrecision] = useState("4")
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  const category = getUnitCategory(categoryId)
  const from = getUnit(categoryId, fromId)
  const to = getUnit(categoryId, toId)
  const parsedValue = input.trim() === "" ? null : Number(input)
  const parsedPrecision = precision.trim() === "" ? Number.NaN : Number(precision)
  const outcome = useMemo(() => {
    if (parsedValue === null) return { state: "empty" as const }
    if (!Number.isFinite(parsedValue)) return { state: "invalid" as const }
    if (!Number.isInteger(parsedPrecision) || parsedPrecision < 0 || parsedPrecision > 12) {
      return { state: "precision" as const }
    }
    if (categoryId !== "temperature" && parsedValue < 0) {
      return { state: "negative" as const }
    }
    try {
      const result = convertUnitValue(parsedValue, categoryId, fromId, toId)
      return { state: "result" as const, result }
    } catch {
      return { state: "range" as const }
    }
  }, [parsedValue, parsedPrecision, categoryId, fromId, toId])

  const locale = language === "bn" ? "bn-BD" : "en-US"
  const safePrecision = Number.isInteger(parsedPrecision) && parsedPrecision >= 0 && parsedPrecision <= 12 ? parsedPrecision : 4
  const numberFormat = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: safePrecision, useGrouping: true }),
    [locale, safePrecision]
  )
  const formattedResult = outcome.state === "result" ? formatUnitValue(outcome.result, safePrecision, locale) : ""
  const formula = categoryId === "temperature"
    ? t("unitConverter.formulaTemperature").replace("{formula}", temperatureFormula(fromId, toId))
    : outcome.state === "result"
      ? t("unitConverter.formulaLinear")
        .replace("{value}", numberFormat.format(parsedValue ?? 0))
        .replace("{ratio}", new Intl.NumberFormat(locale, { maximumSignificantDigits: 12, useGrouping: false }).format(conversionRatio(categoryId, fromId, toId)))
        .replace("{result}", formattedResult)
      : ""

  function selectCategory(nextId: UnitCategoryId) {
    const [nextFrom, nextTo] = unitQuickPairs[nextId]
    setCategoryId(nextId)
    setFromId(nextFrom)
    setToId(nextTo)
    setCopied(false)
    setCopyError(false)
  }

  function applyCommonPair() {
    const [nextFrom, nextTo] = unitQuickPairs[categoryId]
    setFromId(nextFrom)
    setToId(nextTo)
  }

  async function copyResult() {
    setCopied(false)
    setCopyError(false)
    try {
      if (outcome.state !== "result" || !navigator.clipboard?.writeText) throw new Error("clipboard-unavailable")
      await navigator.clipboard.writeText(`${formattedResult} ${to.symbol}`)
      setCopied(true)
    } catch {
      setCopyError(true)
    }
  }

  function clearInput() {
    setInput("")
    setCopied(false)
    setCopyError(false)
  }

  const statusKeys: Record<string, TranslationKey | null> = {
    empty: "unitConverter.empty",
    invalid: "unitConverter.invalid",
    precision: "unitConverter.precisionError",
    negative: "unitConverter.negativeError",
    range: "unitConverter.convertError",
    result: null,
  }
  const statusKey = statusKeys[outcome.state]

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Ruler aria-hidden="true" /></span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("unitConverter.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("unitConverter.subtitle")}</p>
        </div>
      </header>

      <section className="card card-border bg-background">
        <div className="card-body gap-5 p-4 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium">{t("unitConverter.categoryLabel")}
              <select className="select w-full border-border bg-background" value={categoryId} onChange={(event) => selectCategory(event.target.value as UnitCategoryId)}>
                {unitCategories.map((item) => <option key={item.id} value={item.id}>{t(item.nameKey as TranslationKey)}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">{t("unitConverter.precision")}
              <select className="select w-full border-border bg-background" value={precision} onChange={(event) => setPrecision(event.target.value)}>
                {Array.from({ length: 13 }, (_, index) => <option value={index} key={index}>{index}</option>)}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{t("unitConverter.quickPair")}:</span>
            <Button type="button" variant="outline" size="sm" onClick={applyCommonPair}>
              {t(getUnit(categoryId, unitQuickPairs[categoryId][0]).nameKey as TranslationKey)} → {t(getUnit(categoryId, unitQuickPairs[categoryId][1]).nameKey as TranslationKey)}
            </Button>
          </div>

          <div className="grid items-end gap-3 md:grid-cols-[1fr_auto_1fr]">
            <div className="space-y-2">
              <label htmlFor="unit-converter-value" className="text-sm font-medium">{t("unitConverter.value")}</label>
              <Input id="unit-converter-value" type="number" step="any" value={input} onChange={(event) => { setInput(event.target.value); setCopied(false); setCopyError(false) }} aria-invalid={outcome.state !== "result" && outcome.state !== "empty"} />
              <label className="sr-only" htmlFor="unit-converter-from">{t("unitConverter.from")}</label>
              <select id="unit-converter-from" className="select w-full border-border bg-background" value={fromId} onChange={(event) => setFromId(event.target.value)}>
                {category.units.map((item) => <option value={item.id} key={item.id}>{t(item.nameKey as TranslationKey)} ({item.symbol})</option>)}
              </select>
            </div>

            <Button type="button" variant="outline" size="icon-lg" className="justify-self-center" aria-label={t("unitConverter.swap")} title={t("unitConverter.swap")} onClick={() => { setFromId(toId); setToId(fromId); setCopied(false); setCopyError(false) }}>
              <ArrowDownUp aria-hidden="true" />
            </Button>

            <div className="space-y-2">
              <label htmlFor="unit-converter-output" className="text-sm font-medium">{t("unitConverter.to")}</label>
              <output id="unit-converter-output" className="flex h-11 w-full items-center rounded-lg border border-border bg-surface px-3.5 text-lg font-semibold tabular-nums" aria-live="polite" dir="auto">
                {formattedResult || "—"} <span className="ml-2 text-sm font-medium text-muted-foreground">{to.symbol}</span>
              </output>
              <label className="sr-only" htmlFor="unit-converter-to">{t("unitConverter.to")}</label>
              <select id="unit-converter-to" className="select w-full border-border bg-background" value={toId} onChange={(event) => setToId(event.target.value)}>
                {category.units.map((item) => <option value={item.id} key={item.id}>{t(item.nameKey as TranslationKey)} ({item.symbol})</option>)}
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="outline" size="sm" onClick={clearInput}><Eraser aria-hidden="true" />{t("unitConverter.clear")}</Button>
          </div>

          {statusKey && <p role="status" className={`alert py-2 text-sm ${outcome.state === "empty" ? "alert-info" : "alert-error"}`}>{t(statusKey)}</p>}
          {outcome.state === "result" && <div className="rounded-xl border border-border bg-surface p-4" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {t("unitConverter.inputResult")}: <span className="font-medium text-foreground">{numberFormat.format(parsedValue ?? 0)} {from.symbol}</span>
                <span className="mx-2">→</span>
                {t("unitConverter.outputResult")}: <span className="font-semibold text-foreground">{formattedResult} {to.symbol}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => void copyResult()}><Copy aria-hidden="true" />{t("unitConverter.copy")}</Button>
              </div>
            </div>
            <div className="mt-3 border-t border-border pt-3">
              <p className="text-xs font-medium text-muted-foreground">{t("unitConverter.formula")}</p>
              <p className="mt-1 text-sm tabular-nums" dir="auto">{formula}</p>
            </div>
            {categoryId === "storage" && <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t("unitConverter.storageNote")}</p>}
          </div>}
          {copied && <p role="status" className="alert alert-success py-2 text-sm"><Check aria-hidden="true" />{t("unitConverter.copied")}</p>}
          {copyError && <p role="alert" className="alert alert-error py-2 text-sm">{t("unitConverter.copyError")}</p>}
        </div>
      </section>
    </main>
  )
}

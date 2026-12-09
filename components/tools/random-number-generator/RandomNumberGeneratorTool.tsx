"use client"

import { useMemo, useState } from "react"
import { Check, Copy, Dices, Download, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber, type TranslationKey } from "@/data/translations"
import { generateRandomNumbers, validateRandomNumberOptions, type NumberMode } from "@/lib/random-number-generator"

type Results = { values: number[]; formatted: string[]; generation: number; mode: NumberMode; precision: number } | null

const validationKeys: Record<string, TranslationKey> = {
  "invalid-range": "randomNumber.validation.invalidRange",
  "minimum-greater-than-maximum": "randomNumber.validation.order",
  "invalid-quantity": "randomNumber.validation.quantity",
  "invalid-precision": "randomNumber.validation.precision",
  "integer-range-required": "randomNumber.validation.integers",
  "unique-range-too-small": "randomNumber.validation.unique",
  "decimal-range-too-large": "randomNumber.validation.decimalRange",
  "no-decimal-values-in-range": "randomNumber.validation.noDecimals",
}

export function RandomNumberGeneratorTool() {
  const { t, language } = useTranslations()
  const [minimum, setMinimum] = useState("1")
  const [maximum, setMaximum] = useState("100")
  const [quantity, setQuantity] = useState("1")
  const [mode, setMode] = useState<NumberMode>("integer")
  const [unique, setUnique] = useState(false)
  const [precision, setPrecision] = useState("2")
  const [results, setResults] = useState<Results>(null)
  const [error, setError] = useState<TranslationKey | "randomNumber.error.crypto" | null>(null)
  const [notice, setNotice] = useState<TranslationKey | null>(null)
  const [busy, setBusy] = useState(false)

  const parsed = {
    minimum: minimum.trim() === "" ? Number.NaN : Number(minimum),
    maximum: maximum.trim() === "" ? Number.NaN : Number(maximum),
    quantity: quantity.trim() === "" ? Number.NaN : Number(quantity),
    precision: precision.trim() === "" ? Number.NaN : Number(precision),
    mode,
    unique: mode === "integer" && unique,
  }
  const validationError = validateRandomNumberOptions(parsed)

  function generate() {
    setNotice(null)
    const reason = validateRandomNumberOptions(parsed)
    if (reason) {
      setError(validationKeys[reason] ?? "randomNumber.validation.invalidRange")
      return
    }
    setError(null)
    setBusy(true)
    // Yield once so the pressed/loading state is visible before secure sampling.
    window.setTimeout(() => {
      try {
        const generated = generateRandomNumbers(parsed)
        setResults((current) => ({
          ...generated,
          generation: (current?.generation ?? 0) + 1,
          mode,
          precision: parsed.precision,
        }))
      } catch (cause) {
        setError(cause instanceof Error && cause.message === "crypto-unavailable" ? "randomNumber.error.crypto" : "randomNumber.validation.invalidRange")
      } finally {
        setBusy(false)
      }
    }, 0)
  }

  async function copyText(value: string) {
    setError(null)
    setNotice(null)
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard-unavailable")
      await navigator.clipboard.writeText(value)
      setNotice("randomNumber.copied")
    } catch {
      setError("randomNumber.error.copy")
    }
  }

  function download(format: "txt" | "csv") {
    if (!results) return
    const content = format === "csv" ? `number\n${results.formatted.join("\n")}` : results.formatted.join("\n")
    const blob = new Blob([content], { type: format === "csv" ? "text/csv;charset=utf-8" : "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `random-numbers.${format}`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const statistics = useMemo(() => {
    if (!results?.values.length) return null
    const values = results.values
    return {
      minimum: Math.min(...values),
      maximum: Math.max(...values),
      average: values.reduce((sum, value) => sum + value, 0) / values.length,
    }
  }, [results])

  function displayNumber(value: number) {
    const digits = results?.mode === "decimal" ? results.precision : 0
    const formatted = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en-US", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: false,
    }).format(value)
    return formatted
  }

  function localizeDigits(value: string) {
    return language === "bn" ? value.replace(/[0-9]/g, (digit) => String.fromCharCode(0x09e6 + Number(digit))) : value
  }

  function setPreset(min: number, max: number) {
    setMinimum(String(min))
    setMaximum(String(max))
    setError(null)
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Dices aria-hidden="true" /></span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("randomNumber.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("randomNumber.subtitle")}</p>
        </div>
      </header>

      <section className="card card-border bg-background">
        <div className="card-body gap-5 p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">{t("randomNumber.privacy")}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium">{t("randomNumber.minimum")}
              <Input type="number" step="any" value={minimum} onChange={(event) => setMinimum(event.target.value)} aria-invalid={Boolean(validationError)} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">{t("randomNumber.maximum")}
              <Input type="number" step="any" value={maximum} onChange={(event) => setMaximum(event.target.value)} aria-invalid={Boolean(validationError)} />
            </label>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">{t("randomNumber.range")}</p>
            <div className="flex flex-wrap gap-2">
              {[[1, 10], [1, 100], [1, 1000]].map(([min, max]) => (
                <Button key={max} type="button" variant="outline" size="sm" onClick={() => setPreset(min, max)}>{min}–{max}</Button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="flex flex-col gap-1.5 text-sm font-medium">{t("randomNumber.numberType")}
              <select className="select w-full border-border bg-background" value={mode} onChange={(event) => setMode(event.target.value as NumberMode)}>
                <option value="integer">{t("randomNumber.integer")}</option>
                <option value="decimal">{t("randomNumber.decimal")}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">{t("randomNumber.quantity")}
              <Input type="number" min="1" max="1000" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} aria-invalid={Boolean(validationError)} />
            </label>
            {mode === "decimal" ? (
              <label className="flex flex-col gap-1.5 text-sm font-medium">{t("randomNumber.precision")}
                <Input type="number" min="0" max="10" step="1" value={precision} onChange={(event) => setPrecision(event.target.value)} aria-invalid={Boolean(validationError)} />
              </label>
            ) : (
              <label className="flex min-h-11 items-center gap-2 self-end rounded-lg border border-border px-3 text-sm">
                <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={unique} onChange={(event) => setUnique(event.target.checked)} />
                {t("randomNumber.unique")}
              </label>
            )}
          </div>

          {error && <p role="alert" className="alert alert-error py-2 text-sm">{t(error)}</p>}
          {!error && notice && <p role="status" className="alert alert-success py-2 text-sm"><Check aria-hidden="true" />{t(notice)}</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={generate} disabled={busy}>
              <Dices aria-hidden="true" />{busy ? t("common.loading") : results ? t("randomNumber.again") : t("randomNumber.generate")}
            </Button>
            {results && <Button type="button" variant="outline" onClick={() => { setResults(null); setError(null); setNotice(null) }}><Trash2 aria-hidden="true" />{t("randomNumber.clear")}</Button>}
          </div>
          <p className="text-xs text-muted-foreground">{t("randomNumber.randomNote")}</p>
        </div>
      </section>

      <section className="card card-border bg-background" aria-live="polite">
        <div className="card-body gap-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">{t("randomNumber.results")}</h2>
              {results && <p className="text-sm text-muted-foreground">{t("randomNumber.generated").replace("{count}", localizeNumber(results.values.length, language))} · {t("randomNumber.generation").replace("{count}", localizeNumber(results.generation, language))}</p>}
            </div>
            {results && <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => void copyText(results.formatted.join("\n"))}><Copy aria-hidden="true" />{t("randomNumber.copyAll")}</Button>
              <Button type="button" variant="outline" size="sm" onClick={() => download("txt")}><Download aria-hidden="true" />{t("randomNumber.downloadTxt")}</Button>
              <Button type="button" variant="outline" size="sm" onClick={() => download("csv")}><Download aria-hidden="true" />{t("randomNumber.downloadCsv")}</Button>
            </div>}
          </div>
          {!results ? <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">{t("randomNumber.empty")}</p> : <>
            {statistics && <div className="grid gap-3 sm:grid-cols-3">
              {[["randomNumber.minimumResult", statistics.minimum], ["randomNumber.maximumResult", statistics.maximum], ["randomNumber.average", statistics.average]].map(([label, value]) => (
                <div className="rounded-xl border border-border bg-surface p-3" key={String(label)}>
                  <p className="text-xs text-muted-foreground">{t(label as TranslationKey)}</p>
                  <p className="mt-1 font-semibold tabular-nums">{displayNumber(Number(value))}</p>
                </div>
              ))}
            </div>}
            <ol className="grid max-h-96 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
              {results.formatted.map((value, index) => (
                <li key={`${results.generation}-${index}`} className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2">
                  <span className="truncate font-mono text-base tabular-nums" dir="ltr">{localizeDigits(value)}</span>
                  <Button type="button" variant="ghost" size="icon" aria-label={`${t("randomNumber.copy")} ${value}`} onClick={() => void copyText(value)}><Copy aria-hidden="true" /></Button>
                </li>
              ))}
            </ol>
          </>}
        </div>
      </section>
    </main>
  )
}

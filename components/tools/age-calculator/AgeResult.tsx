import { useEffect, useRef, useState } from "react"
import { Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import type { AgeDifference } from "@/lib/age-calculator"
import type { Language } from "@/types"

const units = [
  { field: "years", total: "totalYears", label: "year" },
  { field: "months", total: "totalMonths", label: "month" },
  { field: "days", total: "totalDays", label: "day" },
  { field: "hours", total: "totalHours", label: "hour" },
  { field: "minutes", total: "totalMinutes", label: "minute" },
] as const

type Unit = (typeof units)[number]
export type ResultView = "all" | Unit["field"]

function CountUp({ value, language }: { value: number; language: Language }) {
  const node = useRef<HTMLSpanElement>(null)
  const previous = useRef(0)

  useEffect(() => {
    const element = node.current
    if (!element) return
    const startValue = previous.current
    previous.current = value
    if (
      startValue === value ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return

    const startTime = performance.now()
    let frame: number
    function tick(now: number) {
      const progress = Math.min(1, (now - startTime) / 320)
      const eased = 1 - (1 - progress) ** 3
      if (element)
        element.textContent = localizeNumber(
          Math.round(startValue + (value - startValue) * eased),
          language
        )
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, language])

  return <span ref={node}>{localizeNumber(value, language)}</span>
}

export function AgeResult({
  difference,
  comparison,
  comparing,
  view,
  onViewChange,
}: {
  difference: AgeDifference | null
  comparison?: string
  comparing: boolean
  view: ResultView
  onViewChange: (view: ResultView) => void
}) {
  const { t, language } = useTranslations()
  const [feedback, setFeedback] = useState<{
    copied: boolean
    text: string
  } | null>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function unitLabel(unit: Unit, value: number) {
    return t(`age.${unit.label}${value === 1 ? "One" : "Many"}`)
  }

  function withUnit(unit: Unit, value: number) {
    return `${localizeNumber(value, language)} ${unitLabel(unit, value)}`
  }

  const selected = units.find((unit) => unit.field === view)
  const breakdown = difference
    ? units.map((unit) => withUnit(unit, difference[unit.field])).join(", ")
    : ""
  const total =
    difference && selected
      ? withUnit(selected, difference[selected.total])
      : null
  const text = [comparison, total, breakdown].filter(Boolean).join("\n")

  async function copy() {
    let copied = false
    try {
      await navigator.clipboard.writeText(text)
      copied = true
    } catch {
      // Show localized feedback when clipboard access is unavailable.
    }
    setFeedback({ copied, text })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setFeedback(null), 1800)
  }

  const visibleFeedback = feedback?.text === text ? feedback : null

  return (
    <section
      aria-labelledby="age-result-heading"
      className="min-w-0 space-y-4 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"
    >
      <h2 id="age-result-heading" className="text-lg font-semibold">
        {t(comparing ? "age.resultDifference" : "age.resultAge")}
      </h2>
      <div
        role="group"
        aria-label={t("age.resultView")}
        className="flex flex-wrap gap-1 rounded-lg bg-muted p-1"
      >
        {(["all", ...units.map((unit) => unit.field)] as const).map(
          (option) => (
            <Button
              key={option}
              type="button"
              variant={option === view ? "default" : "ghost"}
              aria-pressed={option === view}
              onClick={() => onViewChange(option)}
              className="min-h-9 motion-reduce:transition-none"
            >
              {t(`age.${option}`)}
            </Button>
          )
        )}
      </div>
      <div aria-live="polite" aria-atomic="true" className="min-w-0">
        {difference ? (
          <div
            key={view}
            className="space-y-3 motion-safe:animate-in motion-safe:duration-150 motion-safe:fade-in"
          >
            {comparison && (
              <p className="text-sm font-semibold break-words">{comparison}</p>
            )}
            {selected ? (
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 rounded-xl border border-border bg-muted/40 p-4">
                <span
                  className="text-3xl font-semibold break-all tabular-nums sm:text-4xl"
                  aria-hidden
                >
                  <CountUp
                    value={difference[selected.total]}
                    language={language}
                  />
                </span>
                <span aria-hidden className="text-sm text-muted-foreground">
                  {unitLabel(selected, difference[selected.total])}
                </span>
                <span className="sr-only">{total}</span>
              </div>
            ) : (
              <div
                aria-hidden
                className="grid grid-cols-2 gap-2 sm:grid-cols-5"
              >
                {units.map((unit) => (
                  <div
                    key={unit.field}
                    className="min-w-0 rounded-lg border border-border bg-muted/40 px-2 py-3 text-center"
                  >
                    <strong className="block text-xl break-all tabular-nums">
                      <CountUp
                        value={difference[unit.field]}
                        language={language}
                      />
                    </strong>
                    <span className="text-xs break-words text-muted-foreground">
                      {unitLabel(unit, difference[unit.field])}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <p className="text-sm text-muted-foreground">{breakdown}</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {t(comparing ? "age.emptyCompare" : "age.emptyAge")}
          </p>
        )}
      </div>
      {difference && (
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={copy}>
            <Copy aria-hidden />
            {t("calculator.copy")}
          </Button>
          <span role="status" className="text-xs text-muted-foreground">
            {visibleFeedback &&
              t(
                visibleFeedback.copied
                  ? "calculator.copied"
                  : "calculator.copyFailed"
              )}
          </span>
        </div>
      )}
    </section>
  )
}

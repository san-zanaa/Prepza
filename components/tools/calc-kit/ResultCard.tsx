"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Calculator, Copy, TriangleExclamationPoint } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { cn } from "@/lib/utils"

export type ResultChip = { id: string; text: string }

type ResultCardProps = {
  label: string
  /** Large primary result; a string or a stacked fraction node. */
  primary: ReactNode
  /** Plain text used for copying and screen-reader announcements. */
  plainText: string
  chips?: readonly ResultChip[]
  /** Small row above the result, e.g. an increase/decrease indicator. */
  indicator?: ReactNode
  /** Enables a short count-up animation for numeric results. */
  countValue?: number
  formatCount?: (value: number) => string
  error?: string
  empty: boolean
  emptyMessage: string
  emptyIcon?: typeof Calculator
  animateChanges?: boolean
}

function useCountUp(
  countValue: number | undefined,
  formatCount: (value: number) => string
): string | null {
  const [animated, setAnimated] = useState<string | null>(null)
  const previous = useRef<number | null>(null)
  const frame = useRef(0)
  const formatRef = useRef(formatCount)

  useEffect(() => {
    formatRef.current = formatCount
  }, [formatCount])

  useEffect(() => {
    if (countValue === undefined) {
      previous.current = null
      return
    }
    const start = previous.current ?? 0
    previous.current = countValue
    const target = countValue
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const instant = start === target || reduced
    const startTime = performance.now()
    function tick(now: number) {
      const progress = instant ? 1 : Math.min(1, (now - startTime) / 300)
      const eased = 1 - (1 - progress) ** 3
      const value = start + (target - start) * eased
      setAnimated(progress < 1 ? formatRef.current(value) : null)
      if (progress < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
    // formatCount is intentionally read through formatRef: it is often an
    // inline callback, and putting it here would restart the count-up on
    // every parent render. Only countValue should drive the animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countValue])

  return animated
}

export function ResultCard({
  label,
  primary,
  plainText,
  chips,
  indicator,
  countValue,
  formatCount = (value) => String(value),
  error,
  empty,
  emptyMessage,
  emptyIcon: EmptyIcon = Calculator,
  animateChanges = true,
}: ResultCardProps) {
  const { t } = useTranslations()
  const animated = useCountUp(countValue, formatCount)
  const [feedback, setFeedback] = useState<"copied" | "failed" | null>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    let copied = false
    try {
      await navigator.clipboard.writeText(plainText)
      copied = true
    } catch {
      // Clipboard access can be unavailable; report it honestly.
    }
    setFeedback(copied ? "copied" : "failed")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setFeedback(null), 1800)
  }

  const signature = [plainText, ...(chips ?? []).map((chip) => chip.text)].join("|")
  const showEmpty = empty && !error

  return (
    <section
      aria-label={label}
      className="min-w-0 space-y-4 rounded-xl border border-border bg-surface bg-linear-to-br from-primary/10 to-transparent p-4 shadow-[var(--shadow-card)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {label}
        </p>
        {!showEmpty && !error ? (
          <Button type="button" variant="ghost" size="sm" onClick={copy}>
            <Copy aria-hidden />
            {t("calculator.copy")}
          </Button>
        ) : null}
      </div>

      <div aria-live="polite" aria-atomic="true" className="min-w-0">
        {showEmpty ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center">
            <EmptyIcon className="size-8 text-muted-foreground" aria-hidden />
            <p className="text-sm text-muted-foreground">{emptyMessage}</p>
          </div>
        ) : error ? (
          <p className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm font-medium text-destructive">
            <TriangleExclamationPoint
              className="mt-0.5 size-4 shrink-0"
              aria-hidden
            />
            {error}
          </p>
        ) : (
          <>
            <span className="sr-only">{plainText}</span>
            <div
              key={animateChanges ? signature : undefined}
              aria-hidden
              className={cn("flex min-w-0 flex-col gap-3", animateChanges && "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-150")}
            >
              {indicator}
              <p className="text-4xl font-semibold break-all tabular-nums sm:text-5xl">
                {animated ?? primary}
              </p>
              {chips && chips.length ? (
                <div className="flex flex-wrap gap-2">
                  {chips.map((chip) => (
                    <span
                      key={chip.id}
                      className="rounded-full border border-border bg-surface/70 px-3 py-1 text-xs font-medium break-words text-muted-foreground"
                    >
                      {chip.text}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>

      <p
        role="status"
        className={cn(
          "min-h-4 text-xs text-muted-foreground",
          feedback === "failed" && "text-destructive"
        )}
      >
        {feedback === "copied"
          ? t("calculator.copied")
          : feedback === "failed"
            ? t("calculator.copyFailed")
            : ""}
      </p>
    </section>
  )
}

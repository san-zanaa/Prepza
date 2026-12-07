import { ChartNoAxesColumnIncreasing, History, RotateCcw, Shuffle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { usePreferences } from "@/contexts/PreferencesContext"
import { classifyWpm, performanceLevels } from "@/lib/productivity-extras/typing"
import { Metrics, useProductivityText } from "./shared"

export function TypingResults({
  wpm,
  rawWpm,
  duration,
  accuracy,
  counts,
  heading,
  onRetry,
  onPassage,
  onViewHistory,
}: {
  wpm: number
  rawWpm: number
  duration: number
  accuracy: number
  counts: { correct: number; incorrect: number; total: number }
  heading: React.Ref<HTMLHeadingElement>
  onRetry: () => void
  onPassage: () => void
  onViewHistory?: () => void
}) {
  const { label, number } = useProductivityText()
  const { language } = usePreferences()
  const durationMinutes = duration / 60_000
  const durationLabel =
    Number.isInteger(durationMinutes)
      ? `${number(durationMinutes)} ${label("minutes")}`
      : `${number(duration / 1000)} ${label("seconds")}`

  const results = [
    { label: label("netWpm"), value: number(wpm) },
    { label: label("rawWpm"), value: number(rawWpm) },
    { label: label("accuracy"), value: `${number(accuracy)}%` },
    { label: label("correct"), value: number(counts.correct) },
    { label: label("incorrect"), value: number(counts.incorrect) },
    { label: label("total"), value: number(counts.total) },
    { label: label("duration"), value: durationLabel },
  ]

  return (
    <section className="flex min-h-0 flex-1 flex-col justify-center rounded-2xl border border-border bg-surface px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/12 text-brand">
              <ChartNoAxesColumnIncreasing aria-hidden className="size-6" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-muted-foreground">{label("result")}</p>
              <h2
                ref={heading}
                tabIndex={-1}
                className="mt-1 text-2xl font-semibold tracking-tight focus:outline-none sm:text-3xl"
              >
                {label("performance")} —{" "}
                <span className="text-brand">{label(classifyWpm(wpm))}</span>
              </h2>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-background px-5 py-4">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {label("netWpm")}
            </p>
            <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums text-foreground sm:text-5xl">
              {number(wpm)}
              <span className="ml-2 text-base font-medium text-muted-foreground">WPM</span>
            </p>
          </div>
        </header>

        <Metrics items={results} label={label("result")} />

        <details className="rounded-xl border border-border bg-background px-4 py-3 text-sm">
          <summary className="w-fit cursor-pointer font-medium text-foreground">
            {label("thresholds")}
          </summary>
          <p className="mt-2 text-muted-foreground">{label("thresholdsHint")}</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
            {performanceLevels.map(({ level, minimum }) => (
              <li key={level}>
                <span className="font-medium text-foreground">{label(level)}</span> — {number(minimum)}+ WPM
              </li>
            ))}
          </ul>
        </details>

        <div className="flex flex-wrap gap-3">
          <Button type="button" className="min-h-11 px-5" onClick={onRetry}>
            <RotateCcw aria-hidden />
            {label("tryAgain")}
          </Button>
          <Button type="button" variant="outline" className="min-h-11 px-5" onClick={onPassage}>
            <Shuffle aria-hidden />
            {label("another")}
          </Button>
          {onViewHistory && (
            <Button type="button" variant="outline" className="min-h-11 px-5" onClick={onViewHistory}>
              <History aria-hidden />
              {language === "bn" ? "ইতিহাস" : "View History"}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}

import { ChartNoAxesColumnIncreasing, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  classifyWpm,
  performanceLevels,
  TEST_DURATION_SECONDS,
} from "@/lib/productivity-extras/typing"
import { action, Metrics, useProductivityText } from "./shared"

export function TypingResults({
  wpm,
  accuracy,
  counts,
  heading,
  onRetry,
  onDifficulty,
  onPassage,
}: {
  wpm: number
  accuracy: number
  counts: { correct: number; incorrect: number; total: number }
  heading: React.Ref<HTMLHeadingElement>
  onRetry: () => void
  onDifficulty: () => void
  onPassage: () => void
}) {
  const { label, number } = useProductivityText()
  const results = [
    { label: label("wpm"), value: number(wpm) },
    { label: label("accuracy"), value: `${number(accuracy)}%` },
    { label: label("correct"), value: number(counts.correct) },
    { label: label("incorrect"), value: number(counts.incorrect) },
    { label: label("total"), value: number(counts.total) },
    {
      label: label("duration"),
      value: `${number(TEST_DURATION_SECONDS)} ${label("seconds")}`,
    },
  ]
  return (
    <section className="space-y-4 rounded-xl border border-border bg-primary/5 p-3.5 sm:p-5">
      <header className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-brand">
          <ChartNoAxesColumnIncreasing aria-hidden className="size-5" />
        </span>
        <div className="min-w-0">
          <h3
            ref={heading}
            tabIndex={-1}
            className="text-lg font-semibold focus:outline-none"
          >
            {label("result")}
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {label("performance")} ·{" "}
            <strong className="text-foreground">
              {label(classifyWpm(wpm))}
            </strong>
          </p>
        </div>
      </header>
      <Metrics items={results} label={label("result")} />
      <details className="text-sm">
        <summary className="w-fit cursor-pointer font-medium">
          {label("thresholds")}
        </summary>
        <p className="mt-2 text-muted-foreground">{label("thresholdsHint")}</p>
        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
          {performanceLevels.map(({ level, minimum }) => (
            <li key={level}>
              {label(level)} · {number(minimum)}+ WPM
            </li>
          ))}
        </ul>
      </details>
      <div className="flex flex-wrap gap-2">
        <Button type="button" className={action} onClick={onRetry}>
          <RotateCcw aria-hidden />
          {label("tryAgain")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={action}
          onClick={onDifficulty}
        >
          {label("changeDifficulty")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={action}
          onClick={onPassage}
        >
          {label("another")}
        </Button>
      </div>
    </section>
  )
}

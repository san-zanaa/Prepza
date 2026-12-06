import { useEffect, useId, useRef } from "react"
import { Play, RotateCcw, Shuffle, Timer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  difficulties,
  type Difficulty,
} from "@/data/productivity-extras/passages"
import { useTypingTest } from "@/hooks/useTypingTest"
import { PassagePreview } from "./PassagePreview"
import { TypingResults } from "./TypingResults"
import { action, editorClass, Metrics, useProductivityText } from "./shared"

export function TypingSpeedTest({ active }: { active: boolean }) {
  const { label, number } = useProductivityText()
  const id = useId()
  const test = useTypingTest()
  const { phase, passage, typed, remaining, counts, wpm, accuracy } = test
  const editor = useRef<HTMLTextAreaElement>(null)
  const picker = useRef<HTMLSelectElement>(null)
  const results = useRef<HTMLHeadingElement>(null)
  const finished = phase === "finished"
  const running = phase === "running"

  useEffect(() => {
    if (finished && active && document.activeElement === editor.current)
      results.current?.focus()
  }, [active, finished])

  function restart(
    focus: "editor" | "difficulty" | "none",
    difficulty = passage.difficulty
  ) {
    test.restart(difficulty)
    if (focus !== "none")
      requestAnimationFrame(() =>
        (focus === "editor" ? editor : picker).current?.focus()
      )
  }

  const announcement = finished
    ? "finished"
    : phase === "idle"
      ? "ready"
      : remaining <= 10
        ? "last"
        : remaining <= 30
          ? "half"
          : "started"
  return (
    <Card className="min-w-0 space-y-5 p-4 sm:p-6">
      <header className="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {label("typing")}
          </h2>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted-foreground">
            {label("typingHelp")}
          </p>
        </div>
        <div
          role="timer"
          aria-live="off"
          aria-label={label("timer")}
          className="flex w-fit min-w-32 items-center gap-2.5 rounded-xl border border-border bg-background px-3 py-2"
        >
          <Timer aria-hidden className="size-5 shrink-0 text-brand" />
          <div>
            <p className="text-xs text-muted-foreground">{label("timer")}</p>
            <p className="text-xl font-semibold tabular-nums">
              {number(remaining)}{" "}
              <span className="text-sm font-medium">{label("seconds")}</span>
            </p>
          </div>
        </div>
        <span className="sr-only" role="status" aria-atomic="true">
          {label(announcement)}
        </span>
      </header>
      <div className="flex flex-wrap items-end gap-2.5">
        <label className="grid min-w-32 gap-1 text-sm font-medium">
          {label("difficulty")}
          <select
            ref={picker}
            value={passage.difficulty}
            disabled={running}
            className="min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
            onChange={(event) =>
              restart("none", event.target.value as Difficulty)
            }
          >
            {difficulties.map((difficulty) => (
              <option key={difficulty} value={difficulty}>
                {label(difficulty)}
              </option>
            ))}
          </select>
        </label>
        {phase === "idle" && (
          <Button
            type="button"
            variant="outline"
            className={action}
            onClick={() => restart("none")}
          >
            <Shuffle aria-hidden />
            {label("another")}
          </Button>
        )}
        <Button
          type="button"
          className={action}
          disabled={phase !== "idle"}
          onClick={() => {
            editor.current?.focus()
            test.begin()
          }}
        >
          <Play aria-hidden />
          {label("start")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={action}
          onClick={() => restart("editor")}
        >
          <RotateCcw aria-hidden />
          {label("restart")}
        </Button>
      </div>
      <div className="grid min-w-0 gap-4 min-[1100px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 space-y-3">
          <PassagePreview
            passage={passage.text}
            typed={typed}
            active={active}
            finished={finished}
            label={label("typingSample")}
          />
          <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium">
              {label("typingField")}
            </label>
            <textarea
              ref={editor}
              id={id}
              value={typed}
              readOnly={finished}
              lang="en"
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              autoComplete="off"
              rows={2}
              placeholder={label("typingPlaceholder")}
              aria-describedby={`${id}-hint`}
              className={`${editorClass} font-mono read-only:opacity-70`}
              onChange={(event) => test.changeInput(event.target.value)}
              onSelect={(event) => {
                const input = event.currentTarget
                if (
                  !finished &&
                  (input.selectionStart !== input.value.length ||
                    input.selectionEnd !== input.value.length)
                ) {
                  input.setSelectionRange(
                    input.value.length,
                    input.value.length
                  )
                }
              }}
              onPaste={(event) => event.preventDefault()}
              onDrop={(event) => event.preventDefault()}
              onCut={(event) => {
                if (!finished) event.preventDefault()
              }}
            />
            <p
              id={`${id}-hint`}
              className="text-xs leading-relaxed text-muted-foreground"
            >
              {label(finished ? "finishedInput" : "typingGuard")}
            </p>
          </div>
        </div>
        {finished ? (
          <TypingResults
            heading={results}
            wpm={wpm}
            accuracy={accuracy}
            counts={counts}
            onRetry={() => restart("editor")}
            onDifficulty={() => restart("difficulty")}
            onPassage={() => restart("none")}
          />
        ) : (
          <Metrics
            items={[
              { label: label("wpm"), value: number(wpm) },
              { label: label("accuracy"), value: `${number(accuracy)}%` },
              { label: label("correct"), value: number(counts.correct) },
              { label: label("incorrect"), value: number(counts.incorrect) },
            ]}
          />
        )}
      </div>
      <details className="border-t border-border pt-3 text-sm">
        <summary className="w-fit cursor-pointer font-medium">
          {label("scoring")}
        </summary>
        <p className="mt-2 max-w-prose leading-relaxed text-muted-foreground">
          {label("scoringHint")} {label("correctionHint")}
        </p>
      </details>
    </Card>
  )
}

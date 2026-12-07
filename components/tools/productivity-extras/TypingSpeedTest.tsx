import { useEffect, useId, useRef, useState } from "react"
import { Clock3, Play, RotateCcw, Shuffle, Target, Zap } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { usePreferences } from "@/contexts/PreferencesContext"
import { authClient } from "@/lib/auth-client"
import { saveTypingResult } from "@/lib/typing-history"
import { difficulties, type Difficulty } from "@/data/productivity-extras/passages"
import { useTypingTest } from "@/hooks/useTypingTest"
import { PassagePreview } from "./PassagePreview"
import { TypingResults } from "./TypingResults"
import { useProductivityText } from "./shared"

const durations = [1, 3, 5] as const

export function TypingSpeedTest({ active, onViewHistory }: { active: boolean; onViewHistory?: () => void }) {
  const { label, number } = useProductivityText()
  const { language } = usePreferences()
  const { data: session, isPending } = authClient.useSession()
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const id = useId()
  const [duration, setDuration] = useState(60_000)
  const test = useTypingTest(duration)
  const { phase, passage, typed, remaining, counts, wpm, rawWpm, accuracy, elapsed } = test
  const editor = useRef<HTMLTextAreaElement>(null)
  const picker = useRef<HTMLSelectElement>(null)
  const results = useRef<HTMLHeadingElement>(null)
  const finished = phase === "finished"
  const running = phase === "running"

  useEffect(() => {
    if (finished && active && document.activeElement === editor.current) {
      results.current?.focus()
    }
  }, [active, finished])

  useEffect(() => {
    if (active && !finished && phase === "idle") {
      editor.current?.focus()
    }
  }, [active, finished, phase])

  function restart(focus: "editor" | "difficulty" | "none", difficulty = passage.difficulty) {
    test.restart(difficulty)
    setSaveState("idle")
    if (focus === "editor") {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => editor.current?.focus())
      })
    }
    if (focus === "difficulty") requestAnimationFrame(() => picker.current?.focus())
  }

  function focusEditor() {
    if (!finished) editor.current?.focus()
  }

  const progress = Math.min(100, Math.max(0, (elapsed / duration) * 100))
  const announcement =
    finished ? "finished" : phase === "idle" ? "ready" : remaining <= 10 ? "last" : remaining <= 30 ? "half" : "started"

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <span className="sr-only" role="status" aria-atomic="true">
        {label(announcement)}
      </span>

      {!finished ? (
        <>
          <div className="rounded-2xl border border-border bg-surface px-3 py-3 sm:px-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <div
                role="timer"
                aria-live="off"
                aria-label={label("timer")}
                className="flex min-w-[7.5rem] items-center gap-2.5"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-brand">
                  <Clock3 aria-hidden className="size-4.5" />
                </span>
                <div>
                  <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {label("timer")}
                  </p>
                  <p className="text-lg font-semibold leading-none tabular-nums text-foreground sm:text-xl">
                    {number(remaining)}
                    <span className="ml-1 text-xs font-medium text-muted-foreground">{label("seconds")}</span>
                  </p>
                </div>
              </div>

              <div className="flex min-w-[5.5rem] items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-positive/10 text-positive">
                  <Zap aria-hidden className="size-4.5" />
                </span>
                <div>
                  <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">WPM</p>
                  <p className="text-lg font-semibold leading-none tabular-nums text-foreground sm:text-xl">
                    {number(wpm)}
                  </p>
                </div>
              </div>

              <div className="flex min-w-[6.5rem] items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-foreground">
                  <Target aria-hidden className="size-4.5" />
                </span>
                <div>
                  <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {label("accuracy")}
                  </p>
                  <p className="text-lg font-semibold leading-none tabular-nums text-foreground sm:text-xl">
                    {number(accuracy)}%
                  </p>
                </div>
              </div>

              <div className="ml-auto flex flex-wrap items-end gap-2">
                <label className="grid gap-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  {label("duration")}
                  <select
                    value={duration}
                    disabled={running}
                    className="min-h-10 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium normal-case tracking-normal text-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
                    onChange={(event) => {
                      test.restart()
                      setSaveState("idle")
                      setDuration(Number(event.target.value))
                    }}
                  >
                    {durations.map((minutes) => (
                      <option key={minutes} value={minutes * 60_000}>
                        {number(minutes)} {label("minutes")}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  {label("difficulty")}
                  <select
                    ref={picker}
                    value={passage.difficulty}
                    disabled={running}
                    className="min-h-10 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium normal-case tracking-normal text-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
                    onChange={(event) => restart("none", event.target.value as Difficulty)}
                  >
                    {difficulties.map((difficulty) => (
                      <option key={difficulty} value={difficulty}>
                        {label(difficulty)}
                      </option>
                    ))}
                  </select>
                </label>

                {phase === "idle" && (
                  <Button type="button" className="min-h-10" onClick={focusEditor}>
                    <Play aria-hidden />
                    {label("start")}
                  </Button>
                )}

                <Button type="button" variant="outline" className="min-h-10" onClick={() => restart("editor")}>
                  <RotateCcw aria-hidden />
                  {label("restart")}
                </Button>

                {phase === "idle" && (
                  <Button type="button" variant="outline" className="min-h-10" onClick={() => restart("none")}>
                    <Shuffle aria-hidden />
                    {label("another")}
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-border/70" aria-hidden>
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {number(Math.round(progress))}%
              </p>
              <span className="sr-only">
                {language === "bn" ? `অগ্রগতি ${Math.round(progress)} শতাংশ` : `Progress ${Math.round(progress)} percent`}
              </span>
            </div>
          </div>

          <PassagePreview
            passage={passage.text}
            typed={typed}
            active={active}
            finished={finished}
            label={label("typingSample")}
            onFocusRequest={focusEditor}
          />

          <div className="sr-only">
            <label htmlFor={id}>{label("typingField")}</label>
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
              rows={1}
              aria-describedby={`${id}-hint`}
              onChange={(event) => test.changeInput(event.target.value)}
              onSelect={(event) => {
                const input = event.currentTarget
                if (!finished && (input.selectionStart !== input.value.length || input.selectionEnd !== input.value.length)) {
                  input.setSelectionRange(input.value.length, input.value.length)
                }
              }}
              onPaste={(event) => event.preventDefault()}
              onDrop={(event) => event.preventDefault()}
              onCut={(event) => {
                if (!finished) event.preventDefault()
              }}
            />
            <p id={`${id}-hint`}>{label("typingGuard")}</p>
          </div>

          <p className="px-1 text-xs text-muted-foreground sm:text-sm">
            {phase === "idle"
              ? language === "bn"
                ? "সময় বেছে নিন, তারপর Start চাপুন বা টাইপ করা শুরু করুন। টাইমার প্রথম অক্ষরে শুরু হবে।"
                : "Choose a duration, then press Start or begin typing. The timer starts on your first character."
              : label("typingGuard")}
          </p>
        </>
      ) : (
        <>
          <TypingResults
            heading={results}
            wpm={wpm}
            rawWpm={rawWpm}
            duration={duration}
            accuracy={accuracy}
            counts={counts}
            onRetry={() => restart("editor")}
            onPassage={() => restart("none")}
            onViewHistory={onViewHistory}
          />

          {isPending ? null : !session?.user ? (
            <p className="px-1 text-sm text-muted-foreground">
              {language === "bn" ? "ফল সংরক্ষণ করতে সাইন ইন করুন। " : "Sign in to save your result. "}
              <Link href="/sign-in?next=%2Ftyping-speed-test" className="text-brand underline underline-offset-4">
                {language === "bn" ? "সাইন ইন" : "Sign in"}
              </Link>
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-3 px-1">
              <Button
                type="button"
                variant="outline"
                disabled={saveState === "saving" || saveState === "saved"}
                onClick={async () => {
                  setSaveState("saving")
                  const result = await saveTypingResult({
                    mode: "timed",
                    duration,
                    wpm,
                    rawWpm,
                    accuracy,
                    correctCharacters: counts.correct,
                    incorrectCharacters: counts.incorrect,
                    totalCharacters: counts.total,
                    difficulty: passage.difficulty,
                  })
                  setSaveState(result.success ? "saved" : "error")
                }}
              >
                {saveState === "saving"
                  ? language === "bn"
                    ? "সংরক্ষণ হচ্ছে..."
                    : "Saving..."
                  : saveState === "saved"
                    ? language === "bn"
                      ? "সংরক্ষিত"
                      : "Saved"
                    : language === "bn"
                      ? "ফল সংরক্ষণ করুন"
                      : "Save result"}
              </Button>
              {saveState === "error" && (
                <p role="alert" className="text-sm text-destructive">
                  {language === "bn" ? "ফল সংরক্ষণ করা যায়নি।" : "Could not save the result."}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

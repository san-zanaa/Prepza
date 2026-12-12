"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { usePreferences } from "@/contexts/PreferencesContext"
import { practiceCategories, practiceCharacters, practiceDifficulties, scorePractice, type PracticeCategory, type PracticeDifficulty } from "@/data/productivity-extras/practice"
import { PassagePreview } from "./PassagePreview"
import { Metrics, useProductivityText } from "./shared"

const words = {
  en: { title: "Typing Practice", category: "Category", difficulty: "Difficulty", progress: "Progress", time: "Time taken", wpm: "Net WPM", accuracy: "Accuracy", correct: "Correct characters", incorrect: "Incorrect characters", finish: "Practice complete", retry: "Try again", next: "Next passage", change: "Change category", seconds: "seconds", privacy: "Practice text stays in this tab." },
}

export function TypingPractice() {
  const { language } = usePreferences()
  const { label, number } = useProductivityText()
  const t = words[language]
  const hintId = useId()
  const [category, setCategory] = useState<PracticeCategory>("general")
  const [difficulty, setDifficulty] = useState<PracticeDifficulty>("beginner")
  const [alternate, setAlternate] = useState(false)
  const [typed, setTyped] = useState("")
  const [elapsed, setElapsed] = useState(0)
  const [finished, setFinished] = useState(false)
  const [started, setStarted] = useState(false)
  const start = useRef<number | null>(null)
  const selector = useRef<HTMLSelectElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const composing = useRef(false)
  const passageLanguage = category === "bangla" ? "bn" : "en"
  const selection = practiceCategories.find((item) => item.id === category)!
  const basePassage = selection.samples[practiceDifficulties.indexOf(difficulty)]
  const passage = alternate
    ? `${basePassage} ${category === "bangla" ? "প্রতিদিনের চেষ্টায় দক্ষতা বাড়ে।" : "A little practice each day builds confidence."}`
    : basePassage
  const target = useMemo(() => practiceCharacters(passage), [passage])
  const score = scorePractice(passage, typed)
  const accuracy = score.total ? score.correct / score.total * 100 : 100
  const wpm = elapsed > 0 ? score.correct / 5 / (elapsed / 60_000) : 0

  useEffect(() => {
    if (finished || !started) return
    const interval = window.setInterval(() => {
      if (start.current !== null) setElapsed(performance.now() - start.current)
    }, 250)
    return () => window.clearInterval(interval)
  }, [finished, started])

  function reset() {
    start.current = null
    setTyped("")
    setElapsed(0)
    setFinished(false)
    setStarted(false)
  }

  function update(next: string, compositionFinished = false) {
    if (finished) return
    const nextCharacters = practiceCharacters(next)
    if (nextCharacters.length > target.length) return
    if (start.current === null && nextCharacters.length) {
      start.current = performance.now()
      setStarted(true)
    }
    setTyped(next)
    if (start.current !== null) setElapsed(performance.now() - start.current)
    if (nextCharacters.length === target.length && (!composing.current || compositionFinished)) setFinished(true)
  }

  function focusInput() {
    input.current?.focus({ preventScroll: true })
  }

  return <Card className="min-w-0 space-y-5 p-4 sm:p-6">
    <h2 className="text-xl font-semibold">{t.title}</h2>
    <div className="flex flex-wrap items-end gap-3">
      <label className="grid gap-1 text-sm font-medium">{t.category}
        <select ref={selector} value={category} onChange={(event) => { reset(); setAlternate(false); setCategory(event.target.value as PracticeCategory) }} className="min-h-11 rounded-lg border border-border bg-background px-3">
          {practiceCategories.map((item) => <option key={item.id} value={item.id}>{item[language]}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">{t.difficulty}
        <select value={difficulty} onChange={(event) => { reset(); setAlternate(false); setDifficulty(event.target.value as PracticeDifficulty) }} className="min-h-11 rounded-lg border border-border bg-background px-3">
          {practiceDifficulties.map((item) => <option key={item} value={item}>{label(item)}</option>)}
        </select>
      </label>
      {!started && (
        <Button type="button" className="min-h-11" onClick={focusInput}>
          {label("practiceStart")}
        </Button>
      )}
    </div>
    <p id={hintId} className="text-sm text-muted-foreground">{label("practiceHint")}</p>
    <div className="relative rounded-2xl focus-within:ring-2 focus-within:ring-primary">
      <textarea
        ref={input}
        className="sr-only"
        aria-label={label("typingField")}
        aria-describedby={hintId}
        lang={passageLanguage}
        value={typed}
        readOnly={finished}
        rows={1}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        autoComplete="off"
        onChange={(event) => update(event.target.value)}
        onCompositionStart={() => { composing.current = true }}
        onCompositionEnd={(event) => { composing.current = false; update(event.currentTarget.value, true) }}
        onPaste={(event) => event.preventDefault()}
        onDrop={(event) => event.preventDefault()}
      />
      <PassagePreview
        passage={passage}
        typed={typed}
        active
        finished={finished}
        label={label("typingSample")}
        language={passageLanguage}
        splitCharacters={practiceCharacters}
        onFocusRequest={finished ? undefined : focusInput}
      />
    </div>
    {finished && <p role="status" className="font-semibold">{t.finish}</p>}
    <Metrics items={[
      { label: t.wpm, value: number(Math.round(wpm)) },
      { label: t.accuracy, value: `${number(accuracy)}%` },
      { label: t.correct, value: number(score.correct) },
      { label: t.incorrect, value: number(score.incorrect) },
      { label: t.progress, value: `${number(score.progress)}%` },
      { label: t.time, value: `${number(elapsed / 1000)} ${t.seconds}` },
    ]} />
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" onClick={() => { reset(); focusInput() }}>{t.retry}</Button>
      <Button type="button" variant="outline" onClick={() => { reset(); setAlternate((current) => !current); focusInput() }}>{t.next}</Button>
      <Button type="button" variant="outline" onClick={() => selector.current?.focus()}>{t.change}</Button>
    </div>
    <p className="text-sm text-muted-foreground">{t.privacy}</p>
  </Card>
}

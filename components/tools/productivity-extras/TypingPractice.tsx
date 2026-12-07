"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { usePreferences } from "@/contexts/PreferencesContext"
import { practiceCategories, practiceCharacters, practiceDifficulties, scorePractice, type PracticeCategory, type PracticeDifficulty } from "@/data/productivity-extras/practice"
import { Metrics, editorClass, useProductivityText } from "./shared"

const words = {
  en: { title: "Typing Practice", description: "Practice at your own pace. The clock starts when you begin typing.", category: "Category", difficulty: "Difficulty", passage: "Practice passage", input: "Type the passage here", progress: "Progress", time: "Time taken", wpm: "Net WPM", accuracy: "Accuracy", correct: "Correct characters", incorrect: "Incorrect characters", finish: "Practice complete", retry: "Try again", next: "Next passage", change: "Change category", seconds: "seconds", privacy: "Practice text stays in this tab." },
  bn: { title: "টাইপিং অনুশীলন", description: "নিজের গতিতে অনুশীলন করুন। টাইপ শুরু করলে সময় গণনা শুরু হবে।", category: "বিভাগ", difficulty: "কঠিনতার স্তর", passage: "অনুশীলনের লেখা", input: "লেখাটি এখানে টাইপ করুন", progress: "অগ্রগতি", time: "ব্যয়িত সময়", wpm: "নেট WPM", accuracy: "নির্ভুলতা", correct: "সঠিক অক্ষর", incorrect: "ভুল অক্ষর", finish: "অনুশীলন শেষ", retry: "আবার চেষ্টা করুন", next: "পরের লেখা", change: "বিভাগ বদলান", seconds: "সেকেন্ড", privacy: "অনুশীলনের লেখা এই ট্যাবেই থাকে।" },
}

export function TypingPractice() {
  const { language } = usePreferences()
  const { label, number } = useProductivityText()
  const t = words[language]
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
  const selection = practiceCategories.find((item) => item.id === category)!
  const basePassage = selection.samples[practiceDifficulties.indexOf(difficulty)]
  const passage = alternate
    ? `${basePassage} ${category === "bangla" ? "প্রতিদিনের চেষ্টায় দক্ষতা বাড়ে।" : "A little practice each day builds confidence."}`
    : basePassage
  const target = useMemo(() => practiceCharacters(passage), [passage])
  const characters = practiceCharacters(typed)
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

  return <Card className="min-w-0 space-y-5 p-4 sm:p-6">
    <header><h2 className="text-xl font-semibold">{t.title}</h2><p className="mt-1 text-sm text-muted-foreground">{t.description}</p></header>
    <div className="flex flex-wrap gap-3">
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
    </div>
    <h3 className="font-medium">{selection[language]} · {label(difficulty)}</h3>
    <div aria-label={t.passage} lang={category === "bangla" ? "bn" : "en"} className="rounded-xl border border-border bg-background p-4 text-lg leading-loose">
      {target.map((character, index) => <span key={index} className={index < characters.length ? character === characters[index] ? "font-semibold text-positive" : "bg-destructive/10 text-destructive underline" : index === characters.length && !finished ? "bg-primary/20 outline-1 outline-primary" : "text-muted-foreground"}>{character}</span>)}
    </div>
    <label className="block space-y-1 text-sm font-medium">{t.input}
      <textarea ref={input} lang={category === "bangla" ? "bn" : "en"} className={editorClass} rows={3} value={typed} readOnly={finished}
        onChange={(event) => update(event.target.value)}
        onCompositionStart={() => { composing.current = true }}
        onCompositionEnd={(event) => { composing.current = false; update(event.currentTarget.value, true) }}
        onPaste={(event) => event.preventDefault()} onDrop={(event) => event.preventDefault()} />
    </label>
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
      <Button type="button" variant="outline" onClick={() => { reset(); input.current?.focus() }}>{t.retry}</Button>
      <Button type="button" variant="outline" onClick={() => { reset(); setAlternate((current) => !current) }}>{t.next}</Button>
      <Button type="button" variant="outline" onClick={() => selector.current?.focus()}>{t.change}</Button>
    </div>
    <p className="text-sm text-muted-foreground">{t.privacy}</p>
  </Card>
}

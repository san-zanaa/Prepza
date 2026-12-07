"use client"

import { useMemo, useState } from "react"
import {
  nextPassage,
  type Difficulty,
} from "@/data/productivity-extras/passages"
import {
  getAccuracy,
  getRawWpm,
  getWpm,
  scoreCharacters,
  TEST_DURATION_MS,
  validTypingEdit,
} from "@/lib/productivity-extras/typing"
import { useTypingClock } from "./useTypingClock"

export function useTypingTest(duration = 60_000) {
  const [selectedPassage, setPassage] = useState(() => nextPassage("beginner"))
  const passage = useMemo(() => ({
    ...selectedPassage,
    text: Array.from({ length: Math.ceil(duration / 60_000) }, () => selectedPassage.text).join(" "),
  }), [selectedPassage, duration])
  const [typed, setTyped] = useState("")
  const clock = useTypingClock(duration)
  const counts = useMemo(
    () => scoreCharacters(passage.text, typed),
    [passage, typed]
  )
  const wpm = Math.round(getWpm(counts.correct, clock.elapsed, duration))
  const rawWpm = Math.round(getWpm(counts.total, clock.elapsed, duration))
  const accuracy = getAccuracy(counts.correct, counts.total)

  function changeInput(next: string) {
    if (
      validTypingEdit(typed, next, passage.text.length) &&
      clock.acceptInput()
    ) {
      setTyped(next)
      if (Array.from(next).length === Array.from(passage.text).length) clock.finish()
    }
  }

  function restart(difficulty: Difficulty = passage.difficulty) {
    clock.reset()
    setTyped("")
    setPassage(nextPassage(difficulty, passage.id))
  }

  return {
    ...clock,
    passage,
    typed,
    counts,
    wpm,
    rawWpm,
    accuracy,
    changeInput,
    restart,
  }
}

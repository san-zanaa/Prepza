"use client"

import { useMemo, useState } from "react"
import {
  nextPassage,
  type Difficulty,
} from "@/data/productivity-extras/passages"
import {
  getAccuracy,
  getWpm,
  scoreCharacters,
  validTypingEdit,
} from "@/lib/productivity-extras/typing"
import { useTypingClock } from "./useTypingClock"

export function useTypingTest() {
  const [passage, setPassage] = useState(() => nextPassage("beginner"))
  const [typed, setTyped] = useState("")
  const clock = useTypingClock()
  const counts = useMemo(
    () => scoreCharacters(passage.text, typed),
    [passage, typed]
  )
  const wpm = Math.round(getWpm(counts.correct, clock.elapsed))
  const accuracy = getAccuracy(counts.correct, counts.total)

  function changeInput(next: string) {
    if (
      validTypingEdit(typed, next, passage.text.length) &&
      clock.acceptInput()
    )
      setTyped(next)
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
    accuracy,
    changeInput,
    restart,
  }
}

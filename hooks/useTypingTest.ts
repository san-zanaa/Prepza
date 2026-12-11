"use client"

import { useEffect, useMemo, useRef, useState } from "react"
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

const PASSAGE_STORAGE_PREFIX = "prepza-typing-last-passage-"

function getLastPassageId(difficulty: Difficulty): string | null {
  try {
    return window.localStorage.getItem(`${PASSAGE_STORAGE_PREFIX}${difficulty}`)
  } catch {
    return null
  }
}

function rememberPassage(difficulty: Difficulty, passageId: string) {
  try {
    window.localStorage.setItem(`${PASSAGE_STORAGE_PREFIX}${difficulty}`, passageId)
  } catch {
    // The test still works when browser storage is unavailable.
  }
}

export function useTypingTest(duration = 60_000) {
  const [selectedPassage, setPassage] = useState(() => nextPassage("beginner"))
  const initialPassageId = useRef(selectedPassage.id)
  const initializedForVisit = useRef(false)
  useEffect(() => {
    if (initializedForVisit.current) return
    initializedForVisit.current = true
    const passage = nextPassage(
      "beginner",
      getLastPassageId("beginner") ?? initialPassageId.current
    )
    setPassage(passage)
    rememberPassage("beginner", passage.id)
  }, [])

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
    const next = nextPassage(difficulty, passage.id)
    setPassage(next)
    rememberPassage(difficulty, next.id)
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

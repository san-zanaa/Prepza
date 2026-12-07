"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import {
  getElapsed,
  getSecondsRemaining,
  TEST_DURATION_MS,
} from "@/lib/productivity-extras/typing"

export function useTypingClock(duration = TEST_DURATION_MS) {
  const startedAt = useRef<number | null>(null)
  const [elapsed, setElapsed] = useState<number | null>(null)
  const [completed, setCompleted] = useState(false)
  const phase =
    completed
      ? "finished"
      : elapsed === null
      ? "idle"
      : elapsed >= duration
        ? "finished"
        : "running"
  const running = phase === "running"

  const sync = useCallback(() => {
    if (startedAt.current !== null)
      setElapsed(getElapsed(startedAt.current, performance.now(), duration))
  }, [duration])

  useEffect(() => {
    if (!running || startedAt.current === null) return
    // The clock follows a deadline so throttled background intervals cannot
    // extend a run. The timeout and input guard also check the same deadline.
    const period = window.setInterval(sync, 200)
    const deadline = window.setTimeout(
      sync,
      duration - getElapsed(startedAt.current, performance.now(), duration)
    )
    document.addEventListener("visibilitychange", sync)
    window.addEventListener("pageshow", sync)
    return () => {
      window.clearInterval(period)
      window.clearTimeout(deadline)
      document.removeEventListener("visibilitychange", sync)
      window.removeEventListener("pageshow", sync)
    }
  }, [running, sync, duration])

  function begin(now = performance.now()) {
    if (startedAt.current !== null) return
    startedAt.current = now
    setElapsed(0)
  }

  function acceptInput() {
    if (completed) return false
    const now = performance.now()
    if (startedAt.current === null) {
      begin(now)
      return true
    }
    const actual = getElapsed(startedAt.current, now, duration)
    setElapsed(actual)
    return actual < duration
  }

  function reset() {
    startedAt.current = null
    setElapsed(null)
    setCompleted(false)
  }

  function finish() {
    if (startedAt.current !== null) {
      setElapsed(getElapsed(startedAt.current, performance.now(), duration))
      setCompleted(true)
    }
  }

  return {
    phase,
    elapsed: elapsed ?? 0,
    remaining: getSecondsRemaining(elapsed ?? 0, duration),
    begin,
    acceptInput,
    reset,
    finish,
  }
}

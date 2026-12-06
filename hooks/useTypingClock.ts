"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import {
  getElapsed,
  getSecondsRemaining,
  TEST_DURATION_MS,
} from "@/lib/productivity-extras/typing"

export function useTypingClock() {
  const startedAt = useRef<number | null>(null)
  const [elapsed, setElapsed] = useState<number | null>(null)
  const phase =
    elapsed === null
      ? "idle"
      : elapsed >= TEST_DURATION_MS
        ? "finished"
        : "running"
  const running = phase === "running"

  const sync = useCallback(() => {
    if (startedAt.current !== null)
      setElapsed(getElapsed(startedAt.current, performance.now()))
  }, [])

  useEffect(() => {
    if (!running || startedAt.current === null) return
    // The clock follows a deadline so throttled background intervals cannot
    // extend a run. The timeout and input guard also check the same deadline.
    const period = window.setInterval(sync, 200)
    const deadline = window.setTimeout(
      sync,
      TEST_DURATION_MS - getElapsed(startedAt.current, performance.now())
    )
    document.addEventListener("visibilitychange", sync)
    window.addEventListener("pageshow", sync)
    return () => {
      window.clearInterval(period)
      window.clearTimeout(deadline)
      document.removeEventListener("visibilitychange", sync)
      window.removeEventListener("pageshow", sync)
    }
  }, [running, sync])

  function begin(now = performance.now()) {
    if (startedAt.current !== null) return
    startedAt.current = now
    setElapsed(0)
  }

  function acceptInput() {
    const now = performance.now()
    if (startedAt.current === null) {
      begin(now)
      return true
    }
    const actual = getElapsed(startedAt.current, now)
    setElapsed(actual)
    return actual < TEST_DURATION_MS
  }

  function reset() {
    startedAt.current = null
    setElapsed(null)
  }

  return {
    phase,
    elapsed: elapsed ?? 0,
    remaining: getSecondsRemaining(elapsed ?? 0),
    begin,
    acceptInput,
    reset,
  }
}

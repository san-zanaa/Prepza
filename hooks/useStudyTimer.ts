"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { createStudySession } from "@/lib/study-api"
import { intervalSeconds } from "@/lib/study-intervals"
import {
  readStudyValue,
  studyTimerLock,
  useStudyValue,
  withStudyLock,
  writeStudyValue,
} from "@/lib/study-storage"
import type { CreateStudySessionInput } from "@/types"

type Interval = { startedAt: number; endedAt: number }
type Timer = {
  startedAt: number
  runningSince: number | null
  runningMode?: "manual" | "pomodoro"
  pausedAt?: number
  elapsed: number
  subject: string
  intervals: Interval[]
  pending?: CreateStudySessionInput
}

const limit = 16 * 3600
const timerKey = (userId: string) => "prepza.studyTimer." + userId

export function isStudyTimerRunning(userId: string) {
  const timer = parse(readStudyValue(timerKey(userId)))
  return timer !== null && timer.runningSince !== null
}

function parse(raw: string): Timer | null {
  try {
    const value = JSON.parse(raw) as Timer | null
    if (
      !value ||
      !Number.isFinite(value.startedAt) ||
      !Number.isFinite(value.elapsed) ||
      value.elapsed < 0 ||
      (value.runningSince !== null && !Number.isFinite(value.runningSince)) ||
      typeof value.subject !== "string"
    )
      return null
    const intervals = Array.isArray(value.intervals)
      ? value.intervals.filter(
          (interval) =>
            Boolean(interval) &&
            Number.isFinite(interval.startedAt) &&
            Number.isFinite(interval.endedAt) &&
            interval.endedAt > interval.startedAt
        )
      : value.elapsed > 0
        ? [{ startedAt: value.startedAt, endedAt: value.startedAt + value.elapsed }]
        : []
    return { ...value, intervals }
  } catch {
    return null
  }
}

function milliseconds(timer: Timer, now: number) {
  if (timer.intervals.length > 0) {
    return timer.intervals.reduce(
      (total, interval) => total + interval.endedAt - interval.startedAt,
      0
    ) + (timer.runningSince === null ? 0 : Math.max(0, now - timer.runningSince))
  }
  return timer.elapsed + (timer.runningSince === null ? 0 : Math.max(0, now - timer.runningSince))
}

function completeSecondIntervals(intervals: Interval[], maxSeconds: number) {
  let remaining = maxSeconds
  const complete: Interval[] = []
  for (const interval of intervals) {
    const seconds = Math.min(
      remaining,
      Math.floor((interval.endedAt - interval.startedAt) / 1000)
    )
    if (seconds > 0) {
      complete.push({
        startedAt: interval.startedAt,
        endedAt: interval.startedAt + seconds * 1000,
      })
      remaining -= seconds
    }
    if (remaining === 0) break
  }
  return complete
}

export function useStudyTimer(userId: string, refresh: () => void) {
  const key = timerKey(userId)
  const raw = useStudyValue(key)
  const timer = parse(raw)
  const [clock, setClock] = useState(() => Date.now())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<"save" | "short" | "auth" | null>(null)
  const inFlight = useRef(false)
  const running = timer != null && timer.runningSince !== null

  useEffect(() => {
    if (!running) return
    const tick = () => setClock(Date.now())
    const interval = window.setInterval(tick, 250)
    document.addEventListener("visibilitychange", tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", tick)
    }
  }, [running])

  function start(subject: string) {
    void withStudyLock(studyTimerLock(userId), () => {
      const current = parse(readStudyValue(key))
      if (current) return
      const now = Date.now()
      setClock(now)
      setError(null)
      writeStudyValue(key, {
        startedAt: now,
        runningSince: now,
        runningMode: "manual",
        elapsed: 0,
        subject: subject.trim(),
        intervals: [],
      })
    })
  }

  const ensurePomodoroFocus = useCallback((startedAt = Date.now()) => {
    void withStudyLock(studyTimerLock(userId), () => {
      const current = parse(readStudyValue(key))
      if (current?.pending || (current && current.runningSince !== null)) return
      if (current && intervalSeconds(current.intervals) >= limit) return

      const now = Date.now()
      setClock(now)
      setError(null)
      writeStudyValue(
        key,
        current
          ? {
              ...current,
              runningSince: startedAt,
              runningMode: "pomodoro",
              pausedAt: undefined,
            }
          : {
              startedAt,
              runningSince: startedAt,
              runningMode: "pomodoro",
              elapsed: 0,
              subject: "",
              intervals: [],
            }
      )
    })
  }, [key, userId])

  const endPomodoroFocus = useCallback((endedAt = Date.now()) => {
    void withStudyLock(studyTimerLock(userId), () => {
      const current = parse(readStudyValue(key))
      if (!current || current.pending || current.runningSince === null || current.runningMode !== "pomodoro") return
      const now = Date.now()
      const intervals = current.runningSince < endedAt
        ? [...current.intervals, { startedAt: current.runningSince, endedAt }]
        : current.intervals
      writeStudyValue(key, {
        ...current,
        runningSince: null,
        runningMode: undefined,
        pausedAt: endedAt,
        elapsed: Math.min(limit * 1000, milliseconds(current, endedAt)),
        intervals,
      })
      setClock(now)
    })
  }, [key, userId])

  function toggle() {
    void withStudyLock(studyTimerLock(userId), () => {
      const current = parse(readStudyValue(key))
      if (!current || current.pending) return
      const now = Date.now()
      setClock(now)
      setError(null)
      if (current.runningSince === null) {
        if (intervalSeconds(current.intervals) >= limit) return
        writeStudyValue(key, {
          ...current,
          runningSince: now,
          runningMode: "manual",
          pausedAt: undefined,
        })
      } else {
        writeStudyValue(key, {
          ...current,
          runningSince: null,
          runningMode: undefined,
          pausedAt: now,
          elapsed: Math.min(limit * 1000, milliseconds(current, now)),
          intervals: [
            ...current.intervals,
            { startedAt: current.runningSince, endedAt: now },
          ],
        })
      }
    })
  }

  async function finish() {
    if (inFlight.current) return
    inFlight.current = true
    try {
      const pending = await withStudyLock(studyTimerLock(userId), () => {
        const current = parse(readStudyValue(key))
        if (!current) return
        const now = Date.now()
        const intervals = [
          ...current.intervals,
          ...(current.runningSince === null
            ? []
            : [{ startedAt: current.runningSince, endedAt: now }]),
        ]
        const capped = completeSecondIntervals(intervals, limit)
        const durationSeconds = intervalSeconds(capped)
        if (!current.pending && durationSeconds < 1) {
          setError("short")
          return
        }
        const session: CreateStudySessionInput = current.pending
          ? { ...current.pending, source: "full" }
          : {
              source: "full",
              startedAt: new Date(capped[0].startedAt).toISOString(),
              endedAt: new Date(capped[capped.length - 1].endedAt).toISOString(),
              durationSeconds,
              subject: current.subject || undefined,
              intervals: capped.map((interval) => ({
                startedAt: new Date(interval.startedAt).toISOString(),
                endedAt: new Date(interval.endedAt).toISOString(),
              })),
            }
        writeStudyValue(key, {
          ...current,
          runningSince: null,
          runningMode: undefined,
          elapsed: durationSeconds * 1000,
          pending: session,
        })
        return session
      })
      if (!pending) return
      setSaving(true)
      setError(null)
      const result = await createStudySession(pending)
      if (!result.success) {
        setError(result.code === "unauthorized" ? "auth" : "save")
        return
      }
      await withStudyLock(studyTimerLock(userId), () => {
        const latest = parse(readStudyValue(key))
        if (latest?.pending?.startedAt === pending.startedAt)
          writeStudyValue(key, null)
      })
      refresh()
    } catch {
      setError("save")
    } finally {
      setSaving(false)
      inFlight.current = false
    }
  }

  const seconds = timer
    ? Math.min(limit, Math.floor(milliseconds(timer, clock) / 1000))
    : 0

  return {
    timer,
    running,
    saving,
    error,
    start,
    ensurePomodoroFocus,
    endPomodoroFocus,
    toggle,
    finish,
    limit,
    seconds,
  }
}

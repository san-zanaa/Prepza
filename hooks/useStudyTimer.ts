"use client"

import { useEffect, useRef, useState } from "react"
import { createStudySession } from "@/lib/study-api"
import {
  readStudyValue,
  studyTimerLock,
  useStudyValue,
  withStudyLock,
  writeStudyValue,
} from "@/lib/study-storage"
import type { CreateStudySessionInput } from "@/types"

type Timer = {
  startedAt: number
  runningSince: number | null
  pausedAt?: number
  elapsed: number
  subject: string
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
    return value
  } catch {
    return null
  }
}

function milliseconds(timer: Timer, now: number) {
  return (
    timer.elapsed +
    (timer.runningSince === null ? 0 : Math.max(0, now - timer.runningSince))
  )
}

function sessionEnd(timer: Timer, now: number) {
  if (timer.runningSince === null) {
    const pausedAt = timer.pausedAt ?? now
    return pausedAt - Math.max(0, timer.elapsed - limit * 1000)
  }
  return Math.min(
    now,
    timer.runningSince + Math.max(0, limit * 1000 - timer.elapsed)
  )
}

export function useStudyTimer(
  userId: string,
  refresh: () => void,
  canStart: () => boolean
) {
  const key = timerKey(userId)
  const raw = useStudyValue(key)
  const timer = parse(raw)
  const [clock, setClock] = useState(() => Date.now())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<"save" | "short" | "auth" | "busy" | null>(
    null
  )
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
      if (parse(readStudyValue(key))) return
      if (!canStart()) {
        setError("busy")
        return
      }
      const now = Date.now()
      setClock(now)
      setError(null)
      writeStudyValue(key, {
        startedAt: now,
        runningSince: now,
        elapsed: 0,
        subject: subject.trim(),
      })
    })
  }

  function toggle() {
    void withStudyLock(studyTimerLock(userId), () => {
      const current = parse(readStudyValue(key))
      if (!current || current.pending) return
      if (current.runningSince === null) {
        if (current.elapsed >= limit * 1000) return
        if (!canStart()) {
          setError("busy")
          return
        }
      }
      const now = Date.now()
      setClock(now)
      setError(null)
      writeStudyValue(
        key,
        current.runningSince === null
          ? { ...current, runningSince: now }
          : {
              ...current,
              runningSince: null,
              pausedAt: sessionEnd(current, now),
              elapsed: Math.min(limit * 1000, milliseconds(current, now)),
            }
      )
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
        const durationSeconds = Math.min(
          limit,
          Math.floor(milliseconds(current, now) / 1000)
        )
        if (!current.pending && durationSeconds < 1) {
          setError("short")
          return
        }
        const pending: CreateStudySessionInput = current.pending
          ? { ...current.pending, source: "full" }
          : {
              source: "full",
              startedAt: new Date(current.startedAt).toISOString(),
              endedAt: new Date(sessionEnd(current, now)).toISOString(),
              durationSeconds,
              subject: current.subject || undefined,
            }
        writeStudyValue(key, {
          ...current,
          runningSince: null,
          elapsed: pending.durationSeconds * 1000,
          pending,
        })
        return pending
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

  return {
    timer,
    running,
    saving,
    error,
    start,
    toggle,
    finish,
    limit,
    seconds: timer
      ? Math.min(limit, Math.floor(milliseconds(timer, clock) / 1000))
      : 0,
  }
}

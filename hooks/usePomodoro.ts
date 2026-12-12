"use client"

import { useCallback, useEffect, useState } from "react"
import { intervalSeconds } from "@/lib/study-intervals"
import { createStudySession } from "@/lib/study-api"
import {
  readStudyValue,
  studyTimerLock,
  useStudyValue,
  withStudyLock,
  writeStudyValue,
} from "@/lib/study-storage"
import type { CreateStudySessionInput, PomodoroConfiguration } from "@/types"

export const phaseFields = {
  focus: "focusMinutes",
  shortBreak: "shortBreakMinutes",
  longBreak: "longBreakMinutes",
} as const

type Phase = keyof typeof phaseFields
type ActiveInterval = { startedAt: number; endedAt: number }
type Timer = {
  phase: Phase
  rounds: number
  roundsSinceLongBreak: number
  roundsBeforeLongBreak: number
  phaseMs: number
  remainingMs: number
  startedAt: number | null
  endsAt: number | null
  intervals: ActiveInterval[]
  queue: CreateStudySessionInput[]
}
type Action = "start" | "pause" | "tick" | "skip" | "reset" | "select"

const timerKey = (userId?: string) =>
  userId ? `prepza.pomodoroTimer.${userId}` : "prepza.pomodoroTimer"
const duration = (phase: Phase, settings: PomodoroConfiguration) =>
  settings[phaseFields[phase]] * 60_000

function storedTimer(raw: string): Timer | null {
  try {
    const timer = JSON.parse(raw) as Timer | null
    if (
      !timer ||
      !Object.hasOwn(phaseFields, timer.phase) ||
      !Number.isFinite(timer.phaseMs) ||
      timer.phaseMs <= 0 ||
      !Number.isFinite(timer.remainingMs) ||
      timer.remainingMs < 0 ||
      !Array.isArray(timer.queue) ||
      (timer.endsAt !== null && !Number.isFinite(timer.endsAt))
    )
      return null
    const intervals = Array.isArray(timer.intervals)
      ? timer.intervals.filter(
          (interval) =>
            Boolean(interval) &&
            Number.isFinite(interval.startedAt) &&
            Number.isFinite(interval.endedAt) &&
            interval.endedAt > interval.startedAt
        )
      : []
    return { ...timer, intervals }
  } catch {
    return null
  }
}

export function isPomodoroRunning(userId: string) {
  const deadline = storedTimer(readStudyValue(timerKey(userId)))?.endsAt
  return typeof deadline === "number" && deadline > Date.now()
}

function makePhase(
  phase: Phase,
  settings: PomodoroConfiguration,
  rounds = 0,
  roundsSinceLongBreak = 0,
  queue: CreateStudySessionInput[] = []
): Timer {
  const phaseMs = duration(phase, settings)
  return {
    phase,
    rounds,
    roundsSinceLongBreak,
    phaseMs,
    queue,
    roundsBeforeLongBreak: settings.roundsBeforeLongBreak,
    startedAt: null,
    endsAt: null,
    intervals: [],
    remainingMs: phaseMs,
  }
}

function advance(
  timer: Timer,
  settings: PomodoroConfiguration,
  completed: boolean,
  signedIn: boolean,
  endedAt: number
) {
  if (timer.phase !== "focus") {
    return makePhase(
      "focus",
      settings,
      timer.rounds,
      timer.roundsSinceLongBreak,
      timer.queue
    )
  }
  const rounds = timer.rounds + Number(completed)
  const since = timer.roundsSinceLongBreak + Number(completed)
  const longBreak = completed && since >= timer.roundsBeforeLongBreak
  const activeInterval = timer.endsAt === null
    ? null
    : {
        startedAt: timer.endsAt - timer.remainingMs,
        endedAt: Math.min(timer.endsAt, endedAt),
      }
  const intervals = activeInterval && activeInterval.endedAt > activeInterval.startedAt
    ? [...timer.intervals, activeInterval]
    : timer.intervals
  const durationSeconds = intervalSeconds(intervals)
  const queue =
    signedIn && intervals.length > 0 && durationSeconds > 0
      ? [
          ...timer.queue,
          {
            source: "pomodoro" as const,
            startedAt: new Date(intervals[0].startedAt).toISOString(),
            endedAt: new Date(intervals[intervals.length - 1].endedAt).toISOString(),
            durationSeconds,
            intervals: intervals.map((interval) => ({
              startedAt: new Date(interval.startedAt).toISOString(),
              endedAt: new Date(interval.endedAt).toISOString(),
            })),
          },
        ]
      : timer.queue
  return makePhase(
    longBreak ? "longBreak" : "shortBreak",
    settings,
    rounds,
    longBreak ? 0 : since,
    queue
  )
}

function queueFocus(timer: Timer, signedIn: boolean, endedAt: number) {
  if (timer.phase !== "focus") return timer.queue
  const activeInterval = timer.endsAt === null
    ? null
    : {
        startedAt: timer.endsAt - timer.remainingMs,
        endedAt: Math.min(timer.endsAt, endedAt),
      }
  const intervals = activeInterval && activeInterval.endedAt > activeInterval.startedAt
    ? [...timer.intervals, activeInterval]
    : timer.intervals
  const durationSeconds = intervalSeconds(intervals)
  if (!signedIn || !durationSeconds) return timer.queue
  return [
    ...timer.queue,
    {
      source: "pomodoro" as const,
      startedAt: new Date(intervals[0].startedAt).toISOString(),
      endedAt: new Date(intervals[intervals.length - 1].endedAt).toISOString(),
      durationSeconds,
      intervals: intervals.map((interval) => ({
        startedAt: new Date(interval.startedAt).toISOString(),
        endedAt: new Date(interval.endedAt).toISOString(),
      })),
    },
  ]
}

export function usePomodoro({
  settings,
  userId,
  onFocusStart,
  onFocusEnd,
  onSaved,
}: {
  settings: PomodoroConfiguration
  userId?: string
  onFocusStart?: (startedAt?: number) => void
  onFocusEnd?: (endedAt?: number) => void
  onSaved?: () => void
}) {
  const key = timerKey(userId)
  const raw = useStudyValue(key)
  const timer = storedTimer(raw) ?? makePhase("focus", settings)
  const deadline = timer.endsAt
  const queued = timer.queue[0]?.startedAt
  const [clock, setClock] = useState(() => Date.now())
  const [syncError, setSyncError] = useState(false)

  const act = useCallback(
    (action: Action, phase?: Phase) => {
      const clock = Date.now()
      setClock(clock)
      if (action === "tick" && (deadline === null || clock < deadline)) return
      void withStudyLock(userId ? studyTimerLock(userId) : key, () => {
        const now = Date.now()
        const current =
          storedTimer(readStudyValue(key)) ?? makePhase("focus", settings)
        const complete = current.endsAt !== null && now >= current.endsAt
        const settled = complete
          ? advance(current, settings, true, Boolean(userId), current.endsAt ?? now)
          : current
        if (action === "reset") {
          const queue = queueFocus(current, Boolean(userId), now)
          writeStudyValue(
            key,
            makePhase("focus", settings, 0, 0, queue)
          )
          return {
            startedFocus: false,
            endedFocus: current.phase === "focus",
            focusEndedAt: current.phase === "focus"
              ? complete && current.endsAt !== null ? current.endsAt : now
              : undefined,
          }
        } else if (complete) {
          writeStudyValue(key, settled)
          return {
            startedFocus: false,
            endedFocus: current.phase === "focus",
            focusEndedAt: current.phase === "focus" ? current.endsAt ?? now : undefined,
          }
        } else if (
          action === "select" &&
          phase &&
          phase !== settled.phase &&
          settled.endsAt === null
        ) {
          const queue = queueFocus(settled, Boolean(userId), now)
          writeStudyValue(
            key,
            makePhase(
              phase,
              settings,
              settled.rounds,
              settled.roundsSinceLongBreak,
              queue
            )
          )
          return {
            startedFocus: false,
            endedFocus: settled.phase === "focus",
            focusEndedAt: settled.phase === "focus" ? now : undefined,
          }
        } else if (action === "skip") {
          writeStudyValue(
            key,
            advance(settled, settings, false, Boolean(userId), now)
          )
          return {
            startedFocus: false,
            endedFocus: current.phase === "focus",
            focusEndedAt: current.phase === "focus"
              ? complete && current.endsAt !== null ? current.endsAt : now
              : undefined,
          }
        } else if (action === "pause" && settled.endsAt !== null) {
          const interval = {
            startedAt: settled.endsAt - settled.remainingMs,
            endedAt: now,
          }
          writeStudyValue(key, {
            ...settled,
            remainingMs: settled.endsAt - now,
            endsAt: null,
            intervals:
              interval.endedAt > interval.startedAt
                ? [...settled.intervals, interval]
                : settled.intervals,
          })
          return {
            startedFocus: false,
            endedFocus: settled.phase === "focus",
            focusEndedAt: settled.phase === "focus" ? now : undefined,
          }
        } else if (action === "start" && settled.endsAt === null) {
          const next =
            settled.startedAt === null
              ? makePhase(
                  settled.phase,
                  settings,
                  settled.rounds,
                  settled.roundsSinceLongBreak,
                  settled.queue
                )
              : settled
          writeStudyValue(key, {
            ...next,
            startedAt: next.startedAt ?? now,
            endsAt: now + next.remainingMs,
          })
          return {
            startedFocus: next.phase === "focus",
            endedFocus: false,
            focusStartedAt: next.phase === "focus" ? now : undefined,
          }
        }
        return { startedFocus: false, endedFocus: false }
      })
        .then(({ startedFocus, endedFocus, focusStartedAt, focusEndedAt }) => {
          const latest = storedTimer(readStudyValue(key))
          const focusRunning =
            latest?.phase === "focus" &&
            latest.endsAt !== null &&
            latest.endsAt > Date.now()
          if (endedFocus && !focusRunning) onFocusEnd?.(focusEndedAt)
          if (startedFocus && focusRunning) onFocusStart?.(focusStartedAt)
        })
    },
    [deadline, key, onFocusEnd, onFocusStart, settings, userId]
  )

  useEffect(() => {
    if (deadline === null) return
    const tick = () => act("tick")
    const first = window.setTimeout(tick, 0)
    const timerId = window.setInterval(tick, 250)
    document.addEventListener("visibilitychange", tick)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timerId)
      document.removeEventListener("visibilitychange", tick)
    }
  }, [act, deadline])

  const sync = useCallback(async () => {
    if (!userId) return
    setSyncError(false)
    await withStudyLock(`${key}:sync`, async () => {
      const pending = storedTimer(readStudyValue(key))?.queue[0]
      if (!pending) return
      const result = await createStudySession(pending)
      if (!result.success) {
        setSyncError(true)
        return
      }
      await withStudyLock(studyTimerLock(userId), () => {
        const latest = storedTimer(readStudyValue(key))
        if (latest) {
          writeStudyValue(key, {
            ...latest,
            queue: latest.queue.filter(
              (item) => item.startedAt !== pending.startedAt
            ),
          })
        }
      })
      onSaved?.()
    })
  }, [key, onSaved, userId])

  useEffect(() => {
    if (!queued) return
    const launch = window.setTimeout(() => void sync(), 0)
    const reconnect = () => void sync()
    window.addEventListener("online", reconnect)
    return () => {
      window.clearTimeout(launch)
      window.removeEventListener("online", reconnect)
    }
  }, [queued, sync])

  const phaseMs =
    timer.startedAt === null ? duration(timer.phase, settings) : timer.phaseMs
  const remainingMs =
    deadline !== null
      ? Math.max(0, Math.min(phaseMs, deadline - clock))
      : timer.startedAt === null
        ? phaseMs
        : timer.remainingMs
  return {
    phase: timer.phase,
    rounds: timer.roundsSinceLongBreak,
    running: deadline !== null,
    paused: deadline === null && timer.startedAt !== null,
    remainingSeconds: Math.ceil(remainingMs / 1000),
    phaseSeconds: phaseMs / 1000,
    syncError,
    sync,
    start: () => act("start"),
    pause: () => act("pause"),
    reset: () => act("reset"),
    skip: () => act("skip"),
    selectPhase: (phase: Phase) => act("select", phase),
  }
}

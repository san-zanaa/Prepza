"use client"

import { useCallback, useEffect, useState } from "react"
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
type Timer = {
  phase: Phase
  rounds: number
  roundsSinceLongBreak: number
  roundsBeforeLongBreak: number
  phaseMs: number
  remainingMs: number
  startedAt: number | null
  endsAt: number | null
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
    return timer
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
    remainingMs: phaseMs,
  }
}

function advance(
  timer: Timer,
  settings: PomodoroConfiguration,
  completed: boolean,
  signedIn: boolean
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
  const { startedAt, endsAt } = timer
  const queue =
    completed && signedIn && startedAt !== null && endsAt !== null
      ? [
          ...timer.queue,
          {
            source: "pomodoro" as const,
            startedAt: new Date(startedAt).toISOString(),
            endedAt: new Date(endsAt).toISOString(),
            durationSeconds: timer.phaseMs / 1000,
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

export function usePomodoro({
  settings,
  userId,
  blocked = false,
  canStart,
  onSaved,
}: {
  settings: PomodoroConfiguration
  userId?: string
  blocked?: boolean
  canStart?: () => boolean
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
          ? advance(current, settings, true, Boolean(userId))
          : current
        if (action === "reset") {
          writeStudyValue(
            key,
            makePhase("focus", settings, 0, 0, settled.queue)
          )
        } else if (complete) {
          writeStudyValue(key, settled)
        } else if (
          action === "select" &&
          phase &&
          phase !== settled.phase &&
          settled.endsAt === null
        ) {
          writeStudyValue(
            key,
            makePhase(
              phase,
              settings,
              settled.rounds,
              settled.roundsSinceLongBreak,
              settled.queue
            )
          )
        } else if (action === "skip") {
          writeStudyValue(
            key,
            advance(settled, settings, false, Boolean(userId))
          )
        } else if (action === "pause" && settled.endsAt !== null) {
          writeStudyValue(key, {
            ...settled,
            remainingMs: settled.endsAt - now,
            endsAt: null,
          })
        } else if (action === "start" && settled.endsAt === null) {
          if (canStart ? !canStart() : blocked) return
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
        }
      })
    },
    [blocked, canStart, deadline, key, settings, userId]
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
    blocked,
    syncError,
    sync,
    start: () => act("start"),
    pause: () => act("pause"),
    reset: () => act("reset"),
    skip: () => act("skip"),
    selectPhase: (phase: Phase) => act("select", phase),
  }
}

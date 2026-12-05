"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  getStudyCalendar,
  getStudySummary,
  listStudySessions,
} from "@/lib/study-api"
import type { StudyDay, StudySession, StudySummary } from "@/types"

const zone = "Asia/Dhaka"
const dateKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: zone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

function range() {
  const parts = dateKey.formatToParts(new Date())
  const part = (type: "year" | "month" | "day") =>
    parts.find((item) => item.type === type)?.value
  const to = `${part("year")}-${part("month")}-${part("day")}`
  const from = new Date(Date.parse(to) - 139 * 86_400_000)
    .toISOString()
    .slice(0, 10)
  return { from, to }
}

type Snapshot = {
  summary: StudySummary
  calendar: StudyDay[]
  sessions: StudySession[]
  cursor: string | null
  today: string
}

export function useStudySummary() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "auth">(
    "loading"
  )
  const [loadingMore, setLoadingMore] = useState(false)
  const [historyError, setHistoryError] = useState(false)
  const generation = useRef(0)
  const paging = useRef(false)
  const invalidate = useCallback(() => {
    generation.current++
  }, [])

  const refresh = useCallback(async () => {
    const request = ++generation.current
    setStatus("loading")
    setHistoryError(false)
    const { from, to } = range()
    const [summary, calendar, sessions] = await Promise.all([
      getStudySummary(),
      getStudyCalendar({ from, to }),
      listStudySessions({ limit: 5 }),
    ])
    if (request !== generation.current) return
    if (!summary.success || !calendar.success || !sessions.success) {
      setStatus(
        [summary, calendar, sessions].some(
          (result) => !result.success && result.code === "unauthorized"
        )
          ? "auth"
          : "error"
      )
      return
    }
    setSnapshot({
      summary: summary.data,
      calendar: calendar.data,
      sessions: sessions.data.items,
      cursor: sessions.data.nextCursor,
      today: to,
    })
    setStatus("ready")
  }, [])

  useEffect(() => {
    // Defer initial fetch so the same refresh routine can also handle button actions.
    const start = window.setTimeout(() => void refresh(), 0)
    const checkDate = () => {
      if (!document.hidden && range().to !== lastDay) {
        lastDay = range().to
        void refresh()
      }
    }
    let lastDay = range().to
    const interval = window.setInterval(checkDate, 30_000)
    document.addEventListener("visibilitychange", checkDate)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", checkDate)
      invalidate()
    }
  }, [invalidate, refresh])

  async function loadMore() {
    if (!snapshot?.cursor || status === "loading" || paging.current) return
    paging.current = true
    const request = generation.current
    setLoadingMore(true)
    setHistoryError(false)
    try {
      const result = await listStudySessions({
        limit: 5,
        cursor: snapshot.cursor,
      })
      if (request !== generation.current) return
      if (!result.success) {
        if (result.code === "unauthorized") setStatus("auth")
        else setHistoryError(true)
        return
      }
      setSnapshot(
        (current) =>
          current && {
            ...current,
            sessions: [...current.sessions, ...result.data.items],
            cursor: result.data.nextCursor,
          }
      )
    } finally {
      paging.current = false
      setLoadingMore(false)
    }
  }

  return { snapshot, status, refresh, loadMore, loadingMore, historyError }
}

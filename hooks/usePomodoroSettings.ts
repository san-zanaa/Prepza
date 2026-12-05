"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { readPomodoroSettings } from "@/lib/pomodoro-settings"
import { getPomodoroSettings, updatePomodoroSettings } from "@/lib/study-api"
import {
  readStudyValue,
  useStudyValue,
  writeStudyValue,
} from "@/lib/study-storage"
import type { PomodoroConfiguration } from "@/types"

export function usePomodoroSettings(userId?: string) {
  const key = userId
    ? `prepza.pomodoroSettings.${userId}`
    : "prepza.pomodoroSettings"
  const raw = useStudyValue(key)
  const [status, setStatus] = useState<
    "loading" | "ready" | "loadError" | "saving" | "saveError"
  >(userId ? "loading" : "ready")
  const generation = useRef(0)

  const load = useCallback(async () => {
    if (!userId) return
    const request = ++generation.current
    setStatus("loading")
    const result = await getPomodoroSettings()
    if (request !== generation.current) return
    if (!result.success) {
      setStatus("loadError")
      return
    }
    writeStudyValue(key, result.data)
    setStatus("ready")
  }, [key, userId])

  const invalidate = useCallback(() => {
    generation.current++
  }, [])

  useEffect(() => {
    if (!userId) return
    const launch = window.setTimeout(() => void load(), 0)
    return () => {
      window.clearTimeout(launch)
      invalidate()
    }
  }, [invalidate, load, userId])

  async function save(settings: Partial<PomodoroConfiguration>) {
    if (!userId) {
      writeStudyValue(key, {
        ...readPomodoroSettings(readStudyValue(key)),
        ...settings,
      })
      return true
    }
    const request = ++generation.current
    setStatus("saving")
    const result = await updatePomodoroSettings(settings)
    if (request !== generation.current) return false
    if (!result.success) {
      setStatus("saveError")
      return false
    }
    writeStudyValue(key, result.data)
    setStatus("ready")
    return true
  }

  const settings = useMemo(() => readPomodoroSettings(raw), [raw])
  return { settings, status, save, load }
}

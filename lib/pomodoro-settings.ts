import type { PomodoroConfiguration } from "@/types"

export const pomodoroLimits = {
  focusMinutes: { min: 1, max: 120 },
  shortBreakMinutes: { min: 1, max: 30 },
  longBreakMinutes: { min: 1, max: 60 },
  roundsBeforeLongBreak: { min: 2, max: 8 },
} as const satisfies Record<
  keyof PomodoroConfiguration,
  { min: number; max: number }
>

export const pomodoroDefaults: PomodoroConfiguration = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  roundsBeforeLongBreak: 4,
}

export const pomodoroFields = Object.keys(
  pomodoroLimits
) as (keyof PomodoroConfiguration)[]

export function validPomodoroValue(
  key: keyof PomodoroConfiguration,
  value: number
) {
  const { min, max } = pomodoroLimits[key]
  return Number.isInteger(value) && value >= min && value <= max
}

export function readPomodoroSettings(raw: string): PomodoroConfiguration {
  try {
    const value = JSON.parse(raw) as Partial<PomodoroConfiguration> | null
    const settings = { ...pomodoroDefaults }
    for (const field of pomodoroFields) {
      const saved = value?.[field]
      if (typeof saved === "number" && validPomodoroValue(field, saved))
        settings[field] = saved
    }
    return settings
  } catch {
    return pomodoroDefaults
  }
}

export type DayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 // Mon-Sun

export type TimetableEntry = {
  id: string
  name: string
  subject: string
  day: DayIndex
  startTime: string // HH:mm
  endTime: string // HH:mm
  location: string
  teacher: string
  color: string
  notes: string
  enabled: boolean
  createdAt: string
  updatedAt: string
}

export type TimetableInput = {
  name: string
  subject: string
  day: DayIndex
  startTime: string
  endTime: string
  location: string
  teacher: string
  color: string
  notes: string
}

export const DAY_KEYS = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"] as const
export const DAY_SHORT = ["mon","tue","wed","thu","fri","sat","sun"] as const

export const COLORS = [
  "#6658E8", "#10B981", "#F59E0B", "#EF4444", "#06B6D4", "#8B5CF6", "#EC4899", "#64748B",
]

const KEY = "prepza.timetable-generator.v1"

export function loadEntries(): TimetableEntry[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isEntry) as TimetableEntry[]
  } catch { return [] }
}

export function saveEntries(items: TimetableEntry[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(KEY, JSON.stringify(items))
}

function isEntry(v: unknown): v is TimetableEntry {
  if (!v || typeof v !== "object") return false
  const o = v as Record<string, unknown>
  return typeof o.id === "string" && typeof o.name === "string" && typeof o.day === "number" && typeof o.startTime === "string" && typeof o.endTime === "string"
}

export function makeId() { return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}` }

export function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return NaN
  return h * 60 + m
}

export function isValidRange(start: string, end: string): boolean {
  const s = toMinutes(start); const e = toMinutes(end)
  return Number.isFinite(s) && Number.isFinite(e) && e > s
}

export function durationMinutes(start: string, end: string): number {
  const s = toMinutes(start); const e = toMinutes(end)
  if (!Number.isFinite(s) || !Number.isFinite(e)) return 0
  return Math.max(0, e - s)
}

export function formatDuration(mins: number, hrLabel: string, minLabel: string): string {
  const h = Math.floor(mins / 60); const m = mins % 60
  if (h <= 0) return `${m} ${minLabel}`
  if (m === 0) return `${h} ${hrLabel}`
  return `${h} ${hrLabel} ${m} ${minLabel}`
}

/** Overlap: same day, both enabled, intervals intersect. Touching boundaries is NOT overlap. */
export function overlaps(a: Pick<TimetableEntry,"day"|"startTime"|"endTime"|"enabled">, b: Pick<TimetableEntry,"day"|"startTime"|"endTime"|"enabled">): boolean {
  if (a.day !== b.day) return false
  if (!a.enabled || !b.enabled) return false
  const aS = toMinutes(a.startTime), aE = toMinutes(a.endTime)
  const bS = toMinutes(b.startTime), bE = toMinutes(b.endTime)
  if (![aS,aE,bS,bE].every(Number.isFinite)) return false
  return aS < bE && bS < aE // touching (==) is false
}

export function findConflicts(candidate: Pick<TimetableEntry,"day"|"startTime"|"endTime"|"enabled">, entries: TimetableEntry[], ignoreId?: string): TimetableEntry[] {
  return entries.filter((e) => e.id !== ignoreId && overlaps(candidate, e))
}

export function todayDayIndex(now = new Date()): DayIndex {
  // JS: 0=Sun..6=Sat => Mon=0..Sun=6
  const js = now.getDay()
  return ((js + 6) % 7) as DayIndex
}

export function nextUpcoming(entries: TimetableEntry[], now = new Date()): TimetableEntry | null {
  const enabled = entries.filter((e) => e.enabled)
  if (enabled.length === 0) return null
  const today = todayDayIndex(now)
  const nowMins = now.getHours() * 60 + now.getMinutes()
  let best: { entry: TimetableEntry; delta: number } | null = null
  for (const e of enabled) {
    const s = toMinutes(e.startTime)
    if (!Number.isFinite(s)) continue
    // days ahead
    const dayDelta = (e.day - today + 7) % 7
    let delta = dayDelta * 1440 + (s - nowMins)
    if (delta < 0) delta += 7 * 1440 // next week
    if (!best || delta < best.delta) best = { entry: e, delta }
  }
  return best?.entry ?? null
}

export function computeStats(entries: TimetableEntry[], now = new Date()) {
  const enabled = entries.filter((e) => e.enabled)
  const totalWeekly = enabled.length
  const totalMinutes = enabled.reduce((sum, e) => sum + durationMinutes(e.startTime, e.endTime), 0)
  const today = todayDayIndex(now)
  const todayEntries = enabled.filter((e) => e.day === today).length
  const next = nextUpcoming(entries, now)
  return { totalWeekly, totalMinutes, todayEntries, next }
}

export function sortEntries(items: TimetableEntry[]): TimetableEntry[] {
  return [...items].sort((a,b) => a.day - b.day || a.startTime.localeCompare(b.startTime) || a.name.localeCompare(b.name))
}

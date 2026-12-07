export type StudyPriority = "low" | "medium" | "high"
export type StudyStatus = "upcoming" | "completed" | "missed"

export type StudyPlanSession = {
  id: string
  subject: string
  topic: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime: string // HH:mm
  notes: string
  priority: StudyPriority
  completed: boolean
  createdAt: string
  updatedAt: string
}

export type StudyPlanInput = {
  subject: string
  topic: string
  date: string
  startTime: string
  endTime: string
  notes: string
  priority: StudyPriority
}

const KEY = "prepza.study-planner.v1"

export function loadSessions(): StudyPlanSession[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isSession)
  } catch {
    return []
  }
}

export function saveSessions(items: StudyPlanSession[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(KEY, JSON.stringify(items))
}

function isSession(v: unknown): v is StudyPlanSession {
  if (!v || typeof v !== "object") return false
  const o = v as Record<string, unknown>
  return typeof o.id === "string" && typeof o.subject === "string" && typeof o.date === "string" && typeof o.startTime === "string" && typeof o.endTime === "string"
}

export function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function durationMinutes(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(":").map(Number)
  const [eh, em] = endTime.split(":").map(Number)
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return 0
  return Math.max(0, (eh * 60 + em) - (sh * 60 + sm))
}

export function formatDuration(mins: number, hrLabel: string, minLabel: string): string {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (h <= 0) return `${m} ${minLabel}`
  if (m === 0) return `${h} ${hrLabel}`
  return `${h} ${hrLabel} ${m} ${minLabel}`
}

export function isValidTimeRange(startTime: string, endTime: string): boolean {
  return durationMinutes(startTime, endTime) > 0
}

export function sessionEndDateTime(s: StudyPlanSession): Date {
  // local time
  return new Date(`${s.date}T${s.endTime}:00`)
}

export function getStatus(s: StudyPlanSession, now = new Date()): StudyStatus {
  if (s.completed) return "completed"
  const end = sessionEndDateTime(s)
  if (end.getTime() < now.getTime()) return "missed"
  return "upcoming"
}

export function isToday(dateStr: string, now = new Date()): boolean {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return dateStr === `${y}-${m}-${d}`
}

export function isThisWeek(dateStr: string, now = new Date()): boolean {
  const date = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(date.getTime())) return false
  const day = now.getDay() // 0 Sun
  const diffToMonday = (day + 6) % 7
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday)
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 7)
  return date >= monday && date < sunday
}

export function isPastDate(dateStr: string, now = new Date()): boolean {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const date = new Date(`${dateStr}T00:00:00`)
  return date < today
}

export function todayStr(now = new Date()) {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function sortSessions(items: StudyPlanSession[]): StudyPlanSession[] {
  return [...items].sort((a, b) => {
    const da = `${a.date}T${a.startTime}`
    const db = `${b.date}T${b.startTime}`
    if (da < db) return -1
    if (da > db) return 1
    return a.subject.localeCompare(b.subject)
  })
}

export function computeStats(items: StudyPlanSession[], now = new Date()) {
  let completed = 0
  let upcoming = 0
  let missed = 0
  let totalMinutes = 0
  for (const s of items) {
    const st = getStatus(s, now)
    if (st === "completed") completed++
    else if (st === "upcoming") upcoming++
    else missed++
    totalMinutes += durationMinutes(s.startTime, s.endTime)
  }
  const total = items.length
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100)
  return { total, completed, upcoming, missed, totalMinutes, completionRate }
}

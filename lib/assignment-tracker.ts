import { targetTimestamp } from "@/lib/countdown-calculator"
import { displayDate } from "@/lib/days-between-dates"
import { parseDate } from "@/lib/working-days-calculator"

export type AssignmentPriority = "low" | "medium" | "high"
export type AssignmentStatus = "notStarted" | "inProgress" | "completed"
export type Assignment = { id: string; title: string; subject: string; instructions: string; date: string; time: string; priority: AssignmentPriority; status: AssignmentStatus; notes: string; createdAt: number }
export type AssignmentInput = Omit<Assignment, "id" | "createdAt">
const KEY = "prepza.assignmentTracker.v1"
const EVENT = "prepza:assignment-tracker"
const empty: Assignment[] = []
let lastRaw: string | null | undefined
let lastParsed: Assignment[] = empty

/** Local wall time; an unspecified time expires at the following local midnight. */
export function assignmentDeadline(item: Pick<Assignment, "date" | "time">): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || parseDate(displayDate(item.date)) === null) return null
  if (item.time) return targetTimestamp(item.date, item.time)
  const [year, month, day] = item.date.split("-").map(Number)
  const midday = new Date(year, month - 1, day, 12)
  if (midday.getFullYear() !== year || midday.getMonth() !== month - 1 || midday.getDate() !== day) return null
  return new Date(year, month - 1, day + 1).getTime()
}
export function isOverdue(item: Assignment, now: number): boolean {
  return item.status !== "completed" && (assignmentDeadline(item) ?? Infinity) <= now
}
export function localDateKey(now: number): string {
  const day = new Date(now)
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`
}
/** Calendar-day difference avoids 23/25-hour daylight-saving errors. */
export function remainingCalendarDays(date: string, now: number): number {
  const [year, month, day] = date.split("-").map(Number)
  const current = new Date(now)
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(current.getFullYear(), current.getMonth(), current.getDate())) / 86400000)
}
function isAssignment(value: unknown): value is Assignment {
  if (!value || typeof value !== "object") return false
  const item = value as Record<string, unknown>
  return typeof item.id === "string" && item.id.length > 0 && item.id.length <= 100 && typeof item.title === "string" && item.title.trim().length > 0 && item.title.length <= 120 && typeof item.subject === "string" && item.subject.trim().length > 0 && item.subject.length <= 80 && typeof item.instructions === "string" && item.instructions.length <= 1000 && typeof item.date === "string" && typeof item.time === "string" && (item.time === "" || /^\d{2}:\d{2}$/.test(item.time)) && assignmentDeadline({ date: item.date, time: item.time }) !== null && (item.priority === "low" || item.priority === "medium" || item.priority === "high") && (item.status === "notStarted" || item.status === "inProgress" || item.status === "completed") && typeof item.notes === "string" && item.notes.length <= 1000 && typeof item.createdAt === "number" && Number.isFinite(item.createdAt)
}
export function readAssignments(): Assignment[] {
  if (typeof window === "undefined") return empty
  let raw: string | null
  try { raw = window.localStorage.getItem(KEY) } catch { return empty }
  if (raw === lastRaw) return lastParsed
  lastRaw = raw
  try {
    const data: unknown = raw ? JSON.parse(raw) : []
    const seen = new Set<string>()
    lastParsed = Array.isArray(data) ? data.filter((entry): entry is Assignment => { if (!isAssignment(entry) || seen.has(entry.id)) return false; seen.add(entry.id); return true }) : empty
  } catch { lastParsed = empty }
  return lastParsed
}
export function serverAssignments(): Assignment[] { return empty }
export function subscribeAssignments(listener: () => void): () => void {
  const storage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) listener() }
  window.addEventListener("storage", storage); window.addEventListener(EVENT, listener)
  return () => { window.removeEventListener("storage", storage); window.removeEventListener(EVENT, listener) }
}
export function writeAssignments(items: Assignment[]): boolean {
  try { window.localStorage.setItem(KEY, JSON.stringify(items)); window.dispatchEvent(new Event(EVENT)); return true } catch { return false }
}

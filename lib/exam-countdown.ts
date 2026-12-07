import { targetTimestamp } from "@/lib/countdown-calculator"
import { displayDate } from "@/lib/days-between-dates"
import { parseDate } from "@/lib/working-days-calculator"

export type Exam = { id: string; name: string; subject: string; date: string; time: string; location: string; notes: string }
export type ExamInput = Omit<Exam, "id">
const KEY = "prepza.examCountdown.v1"
const EVENT = "prepza:exam-countdown"
const empty: Exam[] = []
let lastRaw: string | null | undefined
let lastParsed: Exam[] = empty

/** Use local wall time; an exam without a time stays upcoming until the next local midnight. */
export function examDeadline(exam: Pick<Exam, "date" | "time">): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(exam.date) || parseDate(displayDate(exam.date)) === null) return null
  if (exam.time) return targetTimestamp(exam.date, exam.time)
  const [year, month, day] = exam.date.split("-").map(Number)
  const localDay = new Date(year, month - 1, day, 12)
  if (localDay.getFullYear() !== year || localDay.getMonth() !== month - 1 || localDay.getDate() !== day) return null
  return new Date(year, month - 1, day + 1).getTime()
}
export function examIsToday(date: string, now: number): boolean {
  const today = new Date(now)
  return date === `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`
}
function isExam(value: unknown): value is Exam {
  if (!value || typeof value !== "object") return false
  const item = value as Record<string, unknown>
  return typeof item.id === "string" && item.id.length > 0 && item.id.length <= 100 && typeof item.name === "string" && item.name.trim().length > 0 && item.name.length <= 120 && typeof item.subject === "string" && item.subject.length <= 80 && typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date) && typeof item.time === "string" && (item.time === "" || /^\d{2}:\d{2}$/.test(item.time)) && typeof item.location === "string" && item.location.length <= 120 && typeof item.notes === "string" && item.notes.length <= 1000 && examDeadline({ date: item.date, time: item.time }) !== null
}
export function readExams(): Exam[] {
  if (typeof window === "undefined") return empty
  let raw: string | null
  try { raw = window.localStorage.getItem(KEY) } catch { return empty }
  if (raw === lastRaw) return lastParsed
  lastRaw = raw
  try {
    const data: unknown = raw ? JSON.parse(raw) : []
    const seen = new Set<string>()
    lastParsed = Array.isArray(data) ? data.filter((entry): entry is Exam => { if (!isExam(entry) || seen.has(entry.id)) return false; seen.add(entry.id); return true }) : empty
  } catch { lastParsed = empty }
  return lastParsed
}
export function serverExams(): Exam[] { return empty }
export function subscribeExams(listener: () => void): () => void {
  const storage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) listener() }
  window.addEventListener("storage", storage); window.addEventListener(EVENT, listener)
  return () => { window.removeEventListener("storage", storage); window.removeEventListener(EVENT, listener) }
}
export function writeExams(exams: Exam[]): boolean {
  try { window.localStorage.setItem(KEY, JSON.stringify(exams)); window.dispatchEvent(new Event(EVENT)); return true } catch { return false }
}

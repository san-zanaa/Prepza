import type { Habit, HabitFrequency, HabitLog, Reminder } from "./types"

export function pad(n: number) { return String(n).padStart(2, "0") }

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function addDays(iso: string, days: number): string {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export function startOfWeek(iso: string, weekStartsOn = 1 /* Mon */): string {
  const d = parseISODate(iso)
  const day = d.getDay() // 0 Sun
  const diff = (day < weekStartsOn ? 7 : 0) + day - weekStartsOn
  d.setDate(d.getDate() - diff)
  return toISODate(d)
}

export function endOfWeek(iso: string, weekStartsOn = 1): string {
  return addDays(startOfWeek(iso, weekStartsOn), 6)
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate()
}

export function monthLabel(year: number, monthIndex: number, locale: string) {
  return new Date(year, monthIndex, 1).toLocaleDateString(locale, { month: "long", year: "numeric" })
}

export function formatDate(iso: string, locale: string, opts?: Intl.DateTimeFormatOptions) {
  if (!iso) return ""
  const d = parseISODate(iso)
  return d.toLocaleDateString(locale, opts ?? { year: "numeric", month: "short", day: "numeric" })
}

export function formatTime(hhmm: string, locale: string) {
  if (!hhmm) return ""
  const [h, m] = hhmm.split(":").map(Number)
  const d = new Date()
  d.setHours(h || 0, m || 0, 0, 0)
  return d.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })
}

export function isSameMonth(iso: string, year: number, monthIndex: number) {
  const d = parseISODate(iso)
  return d.getFullYear() === year && d.getMonth() === monthIndex
}

export function compareISO(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0
}

export function isToday(iso: string) {
  return iso === toISODate(new Date())
}

export function isPast(iso: string) {
  return iso < toISODate(new Date())
}

export function isFuture(iso: string) {
  return iso > toISODate(new Date())
}

export function weekdayIndex(iso: string) {
  return parseISODate(iso).getDay() // 0 Sun
}

export function habitDueOnDate(habit: Habit, iso: string): boolean {
  const created = habit.createdAt.slice(0, 10)
  if (iso < created) return false
  const day = weekdayIndex(iso)
  const f: HabitFrequency = habit.frequency
  if (f.type === "daily") return true
  if (f.type === "weekdays") return day >= 1 && day <= 5
  if (f.type === "weekly") return day === weekdayIndex(created)
  if (f.type === "custom") return f.days.includes(day)
  return false
}

export function habitCompletedOnDate(logs: HabitLog[], habitId: string, iso: string) {
  return logs.some((l) => l.habitId === habitId && l.date === iso && l.completed)
}

export function calcStreak(habit: Habit, logs: HabitLog[], today: string) {
  // current streak: consecutive due days ending today or yesterday (if today not due/completed yet)
  let current = 0
  let longest = 0
  let cursor = today
  // walk back up to 366 days
  // find start (created)
  const created = habit.createdAt.slice(0, 10)
  // longest: scan forward from created to today
  let streak = 0
  let d = created
  while (d <= today) {
    if (habitDueOnDate(habit, d)) {
      if (habitCompletedOnDate(logs, habit.id, d)) { streak++; if (streak > longest) longest = streak }
      else { streak = 0 }
    }
    d = addDays(d, 1)
  }
  // current
  streak = 0
  cursor = today
  // allow today to be pending (not missed yet) if due but not completed: count back from yesterday
  const todayDue = habitDueOnDate(habit, today)
  const todayDone = habitCompletedOnDate(logs, habit.id, today)
  if (todayDue && !todayDone) {
    cursor = addDays(today, -1)
  }
  while (cursor >= created) {
    if (habitDueOnDate(habit, cursor)) {
      if (habitCompletedOnDate(logs, habit.id, cursor)) streak++
      else break
    }
    cursor = addDays(cursor, -1)
  }
  // if today done include it (handled above when todayDone true we started at today)
  if (todayDue && todayDone) {
    // recompute from today
    streak = 0
    cursor = today
    while (cursor >= created) {
      if (habitDueOnDate(habit, cursor)) {
        if (habitCompletedOnDate(logs, habit.id, cursor)) streak++
        else break
      }
      cursor = addDays(cursor, -1)
    }
  }
  current = streak
  return { current, longest }
}

export function habitCompletionRate(habit: Habit, logs: HabitLog[], today: string) {
  const created = habit.createdAt.slice(0, 10)
  let due = 0
  let done = 0
  let d = created
  while (d <= today) {
    if (habitDueOnDate(habit, d)) {
      due++
      if (habitCompletedOnDate(logs, habit.id, d)) done++
    }
    d = addDays(d, 1)
  }
  return { due, done, percent: due === 0 ? 0 : Math.round((done / due) * 100) }
}

export function reminderOccursOnDate(reminder: Reminder, iso: string): boolean {
  if (reminder.date > iso) return false
  if (reminder.repeat === "none") return reminder.date === iso
  if (reminder.repeat === "daily") return true
  const start = parseISODate(reminder.date)
  const target = parseISODate(iso)
  if (reminder.repeat === "weekly") return start.getDay() === target.getDay()
  if (reminder.repeat === "monthly") return start.getDate() === target.getDate()
  if (reminder.repeat === "custom") return reminder.customDays.includes(target.getDay())
  return false
}

export function nextReminderOccurrence(reminder: Reminder, fromISO: string): string | null {
  // find next occurrence on/after fromISO within 365 days
  let d = fromISO
  for (let i = 0; i < 366; i++) {
    if (reminderOccursOnDate(reminder, d)) return d
    d = addDays(d, 1)
  }
  return null
}

export function countdownParts(targetISO: string) {
  const target = new Date(targetISO).getTime()
  const now = Date.now()
  const diff = target - now
  if (diff <= 0) return { past: true, days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: diff }
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { past: false, days, hours, minutes, seconds, totalMs: diff }
}

export function uidTime() { return Date.now().toString(36) + Math.random().toString(36).slice(2,8) }

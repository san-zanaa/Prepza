export type Semester = {
  id: string; name: string; academicYear: string; startDate: string; endDate: string; institution: string; notes: string; createdAt: string; updatedAt: string;
}
export type Course = {
  id: string; semesterId: string; name: string; code: string; teacher: string; credits: string; schedule: string; location: string; notes: string; createdAt: string; updatedAt: string;
}
export type EventType = "exam"|"assignmentDeadline"|"quiz"|"presentation"|"project"|"holiday"|"class"|"other"
export type SemesterEvent = {
  id: string; semesterId: string; title: string; type: EventType; courseId: string; date: string; startTime: string; description: string; createdAt: string; updatedAt: string;
}
export type SemesterStore = { semesters: Semester[]; courses: Course[]; events: SemesterEvent[]; activeSemesterId: string }

const KEY = "prepza.semester-planner.v1"

export function loadStore(): SemesterStore {
  if (typeof window === "undefined") return { semesters: [], courses: [], events: [], activeSemesterId: "" }
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { semesters: [], courses: [], events: [], activeSemesterId: "" }
    const p = JSON.parse(raw) as Partial<SemesterStore>
    return {
      semesters: Array.isArray(p.semesters) ? p.semesters as Semester[] : [],
      courses: Array.isArray(p.courses) ? p.courses as Course[] : [],
      events: Array.isArray(p.events) ? p.events as SemesterEvent[] : [],
      activeSemesterId: typeof p.activeSemesterId === "string" ? p.activeSemesterId : "",
    }
  } catch { return { semesters: [], courses: [], events: [], activeSemesterId: "" } }
}
export function saveStore(store: SemesterStore) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(KEY, JSON.stringify(store))
}

export function makeId() { return `${Date.now()}-${Math.random().toString(36).slice(2,9)}` }
export function todayStr(now = new Date()) {
  const y=now.getFullYear(); const m=String(now.getMonth()+1).padStart(2,"0"); const d=String(now.getDate()).padStart(2,"0"); return `${y}-${m}-${d}`
}
export function daysBetween(a: string, b: string) {
  const da = new Date(`${a}T00:00:00`); const db = new Date(`${b}T00:00:00`)
  if (Number.isNaN(da.getTime()) || Number.isNaN(db.getTime())) return 0
  return Math.round((db.getTime()-da.getTime())/86400000)
}
export function semesterProgress(start: string, end: string, now = new Date()) {
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const s = new Date(`${start}T00:00:00`).getTime(); const e = new Date(`${end}T00:00:00`).getTime()
  if ([s,e,t].some(Number.isNaN) || e <= s) return 0
  const pct = ((t - s) / (e - s)) * 100
  return Math.max(0, Math.min(100, pct))
}
export function daysRemaining(end: string, now = new Date()) {
  const t = todayStr(now); return Math.max(0, daysBetween(t, end))
}

export function monthMatrix(year: number, month: number) {
  // month 0-based
  const first = new Date(year, month, 1)
  const startDay = (first.getDay() + 6) % 7 // Mon=0
  const daysInMonth = new Date(year, month+1, 0).getDate()
  const cells: Array<{ date: string; day: number; inMonth: boolean }> = []
  const prevDays = new Date(year, month, 0).getDate()
  for (let i=startDay-1; i>=0; i--) {
    const day = prevDays - i
    const d = new Date(year, month-1, day)
    cells.push({ date: fmtDate(d), day, inMonth: false })
  }
  for (let day=1; day<=daysInMonth; day++) {
    const d = new Date(year, month, day)
    cells.push({ date: fmtDate(d), day, inMonth: true })
  }
  while (cells.length % 7 !== 0) {
    const day = cells.length - (startDay + daysInMonth) + 1
    const d = new Date(year, month+1, day)
    cells.push({ date: fmtDate(d), day, inMonth: false })
  }
  return cells
}
function fmtDate(d: Date) {
  const y=d.getFullYear(); const m=String(d.getMonth()+1).padStart(2,"0"); const day=String(d.getDate()).padStart(2,"0"); return `${y}-${m}-${day}`
}

export const EVENT_COLORS: Record<EventType,string> = {
  exam: "#EF4444", assignmentDeadline: "#F59E0B", quiz: "#8B5CF6", presentation: "#06B6D4", project: "#6658E8", holiday: "#10B981", class: "#64748B", other: "#94A3B8"
}

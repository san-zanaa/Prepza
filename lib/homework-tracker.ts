export type HomeworkPriority = "low" | "medium" | "high"
export type HomeworkStatus = "not_started" | "in_progress" | "completed"

export type HomeworkTask = {
  id: string
  title: string
  subject: string
  description: string
  assignedDate: string // YYYY-MM-DD
  dueDate: string // YYYY-MM-DD
  dueTime: string // HH:mm or ""
  priority: HomeworkPriority
  status: HomeworkStatus
  notes: string
  createdAt: string
  updatedAt: string
}

export type HomeworkInput = Omit<HomeworkTask, "id" | "createdAt" | "updatedAt">

const KEY = "prepza.homework-tracker.v1"

export function loadTasks(): HomeworkTask[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isTask) as HomeworkTask[]
  } catch { return [] }
}

export function saveTasks(items: HomeworkTask[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(KEY, JSON.stringify(items))
}

function isTask(v: unknown): v is HomeworkTask {
  if (!v || typeof v !== "object") return false
  const o = v as Record<string, unknown>
  return typeof o.id === "string" && typeof o.title === "string" && typeof o.subject === "string" && typeof o.dueDate === "string"
}

export function makeId() { return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}` }

export function todayStr(now = new Date()) {
  const y = now.getFullYear(); const m = String(now.getMonth()+1).padStart(2,"0"); const d = String(now.getDate()).padStart(2,"0")
  return `${y}-${m}-${d}`
}

export function isOverdue(task: HomeworkTask, now = new Date()): boolean {
  if (task.status === "completed") return false
  if (!task.dueDate) return false
  if (task.dueTime) {
    const due = new Date(`${task.dueDate}T${task.dueTime}:00`)
    if (Number.isNaN(due.getTime())) return false
    return due.getTime() < now.getTime()
  }
  // no time: overdue after end of due date
  const endOfDay = new Date(`${task.dueDate}T23:59:59`)
  if (Number.isNaN(endOfDay.getTime())) return false
  return endOfDay.getTime() < now.getTime()
}

export function isDueToday(task: HomeworkTask, now = new Date()): boolean {
  return task.dueDate === todayStr(now)
}

export function daysRemaining(task: HomeworkTask, now = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const due = new Date(`${task.dueDate}T00:00:00`)
  if (Number.isNaN(due.getTime())) return 0
  const diff = due.getTime() - today.getTime()
  return Math.round(diff / 86400000)
}

export function computeStats(tasks: HomeworkTask[], now = new Date()) {
  let notStarted = 0, inProgress = 0, completed = 0, overdue = 0, dueToday = 0
  for (const t of tasks) {
    if (t.status === "not_started") notStarted++
    if (t.status === "in_progress") inProgress++
    if (t.status === "completed") completed++
    if (isOverdue(t, now)) overdue++
    if (isDueToday(t, now)) dueToday++
  }
  return { total: tasks.length, notStarted, inProgress, completed, overdue, dueToday }
}

export function priorityRank(p: HomeworkPriority): number {
  return p === "high" ? 3 : p === "medium" ? 2 : 1
}

export function sortTasks(items: HomeworkTask[], sort: "nearest"|"furthest"|"priority"|"recent"): HomeworkTask[] {
  const copy = [...items]
  copy.sort((a,b) => {
    if (sort === "recent") return (b.createdAt || "").localeCompare(a.createdAt || "") || b.id.localeCompare(a.id)
    if (sort === "priority") return priorityRank(b.priority) - priorityRank(a.priority) || a.dueDate.localeCompare(b.dueDate)
    const da = `${a.dueDate}T${a.dueTime || "23:59"}`
    const db = `${b.dueDate}T${b.dueTime || "23:59"}`
    if (sort === "furthest") return db.localeCompare(da)
    return da.localeCompare(db)
  })
  return copy
}

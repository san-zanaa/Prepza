export type Priority = "low" | "medium" | "high"
export type TaskStatus = "pending" | "completed"

export type Subtask = { id: string; title: string; done: boolean }

export type Task = {
  id: string
  title: string
  description: string
  dueDate: string // YYYY-MM-DD or ""
  dueTime: string // HH:mm or ""
  priority: Priority
  category: string
  subtasks: Subtask[]
  status: TaskStatus
  createdAt: string
  updatedAt: string
  completedAt: string | null
}

export type PlanItem = {
  id: string
  title: string
  description: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime: string // HH:mm
  category: string
  priority: Priority
  completed: boolean
  createdAt: string
  updatedAt: string
}

export type HabitFrequency =
  | { type: "daily" }
  | { type: "weekdays"; days: number[] } // 0=Sun..6=Sat
  | { type: "weekly" }
  | { type: "custom"; days: number[] }

export type Habit = {
  id: string
  title: string
  description: string
  frequency: HabitFrequency
  createdAt: string
  updatedAt: string
  archived: boolean
}

export type HabitLog = { habitId: string; date: string /* YYYY-MM-DD */; completed: boolean }

export type GoalMilestone = { id: string; title: string; done: boolean }
export type GoalStatus = "active" | "completed"

export type Goal = {
  id: string
  title: string
  description: string
  category: string
  startDate: string
  targetDate: string
  priority: Priority
  milestones: GoalMilestone[]
  progress: number // 0-100 manual when no milestones
  status: GoalStatus
  createdAt: string
  updatedAt: string
  completedAt: string | null
}

export type ReminderRepeat = "none" | "daily" | "weekly" | "monthly" | "custom"

export type Reminder = {
  id: string
  title: string
  description: string
  date: string // YYYY-MM-DD
  time: string // HH:mm
  category: string
  priority: Priority
  repeat: ReminderRepeat
  customDays: number[] // 0=Sun..6=Sat
  completed: boolean
  snoozedUntil: string | null // ISO
  notifiedAt: string | null
  createdAt: string
  updatedAt: string
}

export type CountdownEvent = {
  id: string
  title: string
  description: string
  dateTime: string // ISO/local datetime string YYYY-MM-DDTHH:mm
  category: string
  imageDataUrl: string | null
  favorite: boolean
  createdAt: string
  updatedAt: string
}

export type Note = {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  pinned: boolean
  favorite: boolean
  archived: boolean
  createdAt: string
  updatedAt: string
}

export type ProductivityData = {
  version: 1
  tasks: Task[]
  plans: PlanItem[]
  habits: Habit[]
  habitLogs: HabitLog[]
  goals: Goal[]
  reminders: Reminder[]
  events: CountdownEvent[]
  notes: Note[]
}

export const emptyProductivityData = (): ProductivityData => ({
  version: 1,
  tasks: [],
  plans: [],
  habits: [],
  habitLogs: [],
  goals: [],
  reminders: [],
  events: [],
  notes: [],
})

import { Bell, Calendar, CalendarDays, CalendarRange, CheckSquare, Clock3, Flag, ListTodo, NotebookPen, Repeat2 } from "lucide-react"
import type { Tool } from "@/types"

export const productivityHub: Tool = {
  id: "productivity",
  href: "/productivity",
  name: { en: "Personal Productivity" },
  description: { en: "Plan your day, track habits and goals, and stay organized." },
  icon: ListTodo,
  plan: [],
  status: "available",
}

export const productivityTools: Tool[] = [
  { id: "todo-list", href: "/todo-list", name: { en: "To-Do List" }, description: { en: "Create and manage tasks with priorities and due dates." }, icon: CheckSquare, plan: [], status: "available" },
  { id: "daily-planner", href: "/daily-planner", name: { en: "Daily Planner" }, description: { en: "Plan your day with a clear timeline." }, icon: Clock3, plan: [], status: "available" },
  { id: "weekly-planner", href: "/weekly-planner", name: { en: "Weekly Planner" }, description: { en: "See and organize your whole week at a glance." }, icon: CalendarRange, plan: [], status: "available" },
  { id: "monthly-planner", href: "/monthly-planner", name: { en: "Monthly Planner" }, description: { en: "Plan tasks and events across the month." }, icon: CalendarDays, plan: [], status: "available" },
  { id: "habit-tracker", href: "/habit-tracker", name: { en: "Habit Tracker" }, description: { en: "Build habits and track streaks over time." }, icon: Repeat2, plan: [], status: "available" },
  { id: "goal-tracker", href: "/goal-tracker", name: { en: "Goal Tracker" }, description: { en: "Set goals, milestones, and measure progress." }, icon: Flag, plan: [], status: "available" },
  { id: "reminder-manager", href: "/reminder-manager", name: { en: "Reminder Manager" }, description: { en: "Create reminders and never miss important things." }, icon: Bell, plan: [], status: "available" },
  { id: "event-countdown", href: "/event-countdown", name: { en: "Event Countdown" }, description: { en: "Count down to your important events." }, icon: Calendar, plan: [], status: "available" },
  { id: "notes-manager", href: "/notes-manager", name: { en: "Notes Manager" }, description: { en: "Write, organize, and find your notes easily." }, icon: NotebookPen, plan: [], status: "available" },
]

export const productivityToolIds = productivityTools.map((t) => t.id)

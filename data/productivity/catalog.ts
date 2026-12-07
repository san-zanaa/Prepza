import { Bell, Calendar, CalendarDays, CalendarRange, CheckSquare, Clock3, Flag, ListTodo, NotebookPen, Repeat2 } from "lucide-react"
import type { Tool } from "@/types"

export const productivityHub: Tool = {
  id: "productivity",
  href: "/productivity",
  name: { en: "Personal Productivity", bn: "ব্যক্তিগত প্রোডাক্টিভিটি" },
  description: { en: "Plan your day, track habits and goals, and stay organized.", bn: "আপনার দিন পরিকল্পনা করুন, অভ্যাস ও লক্ষ্য ট্র্যাক করুন এবং সংগঠিত থাকুন।" },
  icon: ListTodo,
  plan: [],
  status: "available",
}

export const productivityTools: Tool[] = [
  { id: "todo-list", href: "/todo-list", name: { en: "To-Do List", bn: "টু-ডু লিস্ট" }, description: { en: "Create and manage tasks with priorities and due dates.", bn: "অগ্রাধিকার ও নির্দিষ্ট সময়সহ কাজ তৈরি ও পরিচালনা করুন।" }, icon: CheckSquare, plan: [], status: "available" },
  { id: "daily-planner", href: "/daily-planner", name: { en: "Daily Planner", bn: "দৈনিক পরিকল্পনাকারী" }, description: { en: "Plan your day with a clear timeline.", bn: "একটি পরিষ্কার টাইমলাইন দিয়ে আপনার দিন পরিকল্পনা করুন।" }, icon: Clock3, plan: [], status: "available" },
  { id: "weekly-planner", href: "/weekly-planner", name: { en: "Weekly Planner", bn: "সাপ্তাহিক পরিকল্পনাকারী" }, description: { en: "See and organize your whole week at a glance.", bn: "এক নজরে পুরো সপ্তাহ দেখুন ও সাজান।" }, icon: CalendarRange, plan: [], status: "available" },
  { id: "monthly-planner", href: "/monthly-planner", name: { en: "Monthly Planner", bn: "মাসিক পরিকল্পনাকারী" }, description: { en: "Plan tasks and events across the month.", bn: "পুরো মাসজুড়ে কাজ ও ইভেন্ট পরিকল্পনা করুন।" }, icon: CalendarDays, plan: [], status: "available" },
  { id: "habit-tracker", href: "/habit-tracker", name: { en: "Habit Tracker", bn: "অভ্যাস ট্র্যাকার" }, description: { en: "Build habits and track streaks over time.", bn: "অভ্যাস গড়ুন এবং সময়ের সাথে স্ট্রিক ট্র্যাক করুন।" }, icon: Repeat2, plan: [], status: "available" },
  { id: "goal-tracker", href: "/goal-tracker", name: { en: "Goal Tracker", bn: "লক্ষ্য ট্র্যাকার" }, description: { en: "Set goals, milestones, and measure progress.", bn: "লক্ষ্য, মাইলস্টোন নির্ধারণ করুন এবং অগ্রগতি মাপুন।" }, icon: Flag, plan: [], status: "available" },
  { id: "reminder-manager", href: "/reminder-manager", name: { en: "Reminder Manager", bn: "রিমাইন্ডার ম্যানেজার" }, description: { en: "Create reminders and never miss important things.", bn: "রিমাইন্ডার তৈরি করুন এবং গুরুত্বপূর্ণ কিছু মিস করবেন না।" }, icon: Bell, plan: [], status: "available" },
  { id: "event-countdown", href: "/event-countdown", name: { en: "Event Countdown", bn: "ইভেন্ট কাউন্টডাউন" }, description: { en: "Count down to your important events.", bn: "আপনার গুরুত্বপূর্ণ ইভেন্টের কাউন্টডাউন দেখুন।" }, icon: Calendar, plan: [], status: "available" },
  { id: "notes-manager", href: "/notes-manager", name: { en: "Notes Manager", bn: "নোট ম্যানেজার" }, description: { en: "Write, organize, and find your notes easily.", bn: "সহজে নোট লিখুন, সাজান এবং খুঁজুন।" }, icon: NotebookPen, plan: [], status: "available" },
]

export const productivityToolIds = productivityTools.map((t) => t.id)

"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { ArrowRight, Search, CheckCircle2, Clock, Flame, Bell, Calendar } from "lucide-react"
import { useProductivity } from "@/lib/productivity/store"
import { productivityTools } from "@/data/productivity/catalog"
import { nextReminderOccurrence, habitDueOnDate, habitCompletedOnDate } from "@/lib/productivity/date"
import { todayISO } from "@/lib/productivity/store"
import { Input } from "@/components/ui/input"
import { Panel, Empty } from "./shared"

export function ProductivityDashboard() {
  const data = useProductivity()
  const [q, setQ] = useState("")
  const today = todayISO()

  const pendingTasks = data.tasks.filter(t=>t.status==="pending").length
  const completedTasks = data.tasks.filter(t=>t.status==="completed").length
  const todayTasks = data.tasks.filter(t=>t.dueDate===today)
  const todayDone = todayTasks.filter(t=>t.status==="completed").length
  const activeHabits = data.habits.filter(h=>!h.archived)
  const habitsDueToday = activeHabits.filter(h=>habitDueOnDate(h, today))
  const habitsDoneToday = habitsDueToday.filter(h=>habitCompletedOnDate(data.habitLogs, h.id, today)).length

  const upcomingReminders = useMemo(()=>data.reminders
    .filter(r=>!r.completed)
    .map(r=>({r, next: nextReminderOccurrence(r,today)}))
    .filter(x=>x.next)
    .sort((a,b)=> (a.next!+a.r.date+a.r.time).localeCompare(b.next!+b.r.date+b.r.time))
    .slice(0,5),[data.reminders,today])

  const [now, setNow] = useState(0)
  const [recentIds, setRecentIds] = useState<string[]>([])
  useEffect(() => {
    const id = window.setTimeout(() => {
      setNow(Date.now())
      try { setRecentIds(JSON.parse(localStorage.getItem("prepza:recent-tools") || "[]") as string[]) } catch { setRecentIds([]) }
    }, 0)
    return () => window.clearTimeout(id)
  }, [])

  const upcomingEvents = useMemo(()=>data.events
    .filter(e=> now > 0 && new Date(e.dateTime).getTime() >= now)
    .sort((a,b)=>new Date(a.dateTime).getTime()-new Date(b.dateTime).getTime())
    .slice(0,5),[data.events, now])

  const filtered = useMemo(()=>{
    const term=q.trim().toLowerCase()
    if(!term) return productivityTools
    return productivityTools.filter(t=>`${t.name.en} ${t.name.bn} ${t.description.en} ${t.description.bn}`.toLowerCase().includes(term))
  },[q])

  const quick = productivityTools.filter(t=>recentIds.includes(t.id)).slice(0,4)

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-medium text-brand">Personal Productivity</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Organize your day, your way</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">Plan tasks, build habits, track goals, and keep important notes and reminders in one place. Your data stays private in your browser.</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Panel><div className="flex items-center gap-3"><div className="rounded-lg bg-primary/10 p-2 text-primary"><Clock className="size-5"/></div><div><p className="text-xs text-muted-foreground">Pending tasks</p><p className="text-2xl font-semibold">{pendingTasks}</p></div></div></Panel>
        <Panel><div className="flex items-center gap-3"><div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400"><CheckCircle2 className="size-5"/></div><div><p className="text-xs text-muted-foreground">Completed tasks</p><p className="text-2xl font-semibold">{completedTasks}</p></div></div></Panel>
        <Panel><div className="flex items-center gap-3"><div className="rounded-lg bg-amber-500/10 p-2 text-amber-600 dark:text-amber-400"><Flame className="size-5"/></div><div><p className="text-xs text-muted-foreground">Active habits</p><p className="text-2xl font-semibold">{activeHabits.length}</p><p className="text-[11px] text-muted-foreground">{habitsDoneToday}/{habitsDueToday.length} done today</p></div></div></Panel>
        <Panel><div className="flex items-center gap-3"><div className="rounded-lg bg-primary/10 p-2 text-primary"><Calendar className="size-5"/></div><div><p className="text-xs text-muted-foreground">Today&apos;s tasks</p><p className="text-2xl font-semibold">{todayDone}/{todayTasks.length}</p><p className="text-[11px] text-muted-foreground">completed today</p></div></div></Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <div className="mb-3 flex items-center gap-2"><Bell className="size-4 text-primary"/><h2 className="text-sm font-semibold">Upcoming reminders</h2></div>
          {upcomingReminders.length===0 ? <p className="text-sm text-muted-foreground">No upcoming reminders. Create one to get started.</p> : (
            <div className="space-y-2">{upcomingReminders.map(({r,next})=>(<div key={r.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2"><div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{r.title}</p><p className="text-xs text-muted-foreground">{next} {r.time}</p></div><Link href="/reminder-manager" className="text-xs text-primary hover:underline">Open</Link></div>))}</div>
          )}
        </Panel>
        <Panel>
          <div className="mb-3 flex items-center gap-2"><Calendar className="size-4 text-primary"/><h2 className="text-sm font-semibold">Upcoming events</h2></div>
          {upcomingEvents.length===0 ? <p className="text-sm text-muted-foreground">No upcoming events. Add a countdown to track an important date.</p> : (
            <div className="space-y-2">{upcomingEvents.map((e)=>(<div key={e.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2"><div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{e.title}</p><p className="text-xs text-muted-foreground">{new Date(e.dateTime).toLocaleString()}</p></div><Link href="/event-countdown" className="text-xs text-primary hover:underline">Open</Link></div>))}</div>
          )}
        </Panel>
      </div>

      {quick.length>0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold">Quick access</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {quick.map((tool)=>{ const Icon=tool.icon; return <Link key={tool.id} href={tool.href} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 hover:border-primary/40 transition-colors"><div className="rounded-lg bg-primary/10 p-2 text-primary"><Icon className="size-5"/></div><span className="text-sm font-medium">{tool.name.en}</span></Link> })}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-sm font-semibold">All productivity tools</h2>
          <label className="relative block sm:max-w-xs w-full"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search tools..." className="min-h-10 pl-9" /></label>
        </div>
        {filtered.length===0 ? <Empty title="No tools found" description="Try a different search." /> : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((tool)=>{
              const Icon=tool.icon
              return (
                <Link key={tool.id} href={tool.href} className="group rounded-xl border border-border bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="rounded-xl bg-primary/10 p-2.5 text-primary"><Icon className="size-5"/></div>
                    <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{tool.name.en}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{tool.description.en}</p>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

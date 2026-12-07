"use client"

import { useMemo, useState } from "react"
import { Plus, Pencil, Trash2, CheckCircle2, Circle, Flame } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useProductivity, updateProductivity, uid, todayISO, nowISO } from "@/lib/productivity/store"
import type { Habit, HabitFrequency } from "@/lib/productivity/types"
import { addDays, calcStreak, habitCompletedOnDate, habitCompletionRate, habitDueOnDate, startOfWeek, toISODate } from "@/lib/productivity/date"
import { Empty, Field, Panel, SelectField, Shell, TextAreaField, TextInput, Chip } from "./shared"

const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]

function freqLabel(f: HabitFrequency) {
  if (f.type === "daily") return "Daily"
  if (f.type === "weekdays") return "Weekdays"
  if (f.type === "weekly") return "Weekly"
  return `Custom (${f.days.map((d)=>dayNames[d]).join(", ")})`
}

export function HabitTrackerTool() {
  const data = useProductivity()
  const today = todayISO()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Habit | null>(null)
  const [form, setForm] = useState({ title:"", description:"", freqType:"daily" as HabitFrequency["type"], customDays: [1,2,3,4,5] as number[] })
  const [view, setView] = useState<"week"|"month">("week")

  const habits = data.habits.filter((h)=>!h.archived)
  const weekStart = startOfWeek(today, 1)
  const weekDays = Array.from({length:7},(_,i)=>addDays(weekStart,i))
  const monthDays = useMemo(()=>{
    const d = new Date(); const y=d.getFullYear(); const m=d.getMonth();
    const total = new Date(y,m+1,0).getDate();
    return Array.from({length:total},(_,i)=>toISODate(new Date(y,m,i+1)))
  },[])

  function reset(){ setEditing(null); setForm({ title:"", description:"", freqType:"daily", customDays:[1,2,3,4,5]}); setShowForm(false) }
  function startEdit(h:Habit){ setEditing(h); setForm({ title:h.title, description:h.description, freqType:h.frequency.type, customDays: h.frequency.type==="custom"?h.frequency.days : h.frequency.type==="weekdays"?[1,2,3,4,5]:[1,2,3,4,5]}); setShowForm(true) }
  function save(){
    const title=form.title.trim(); if(!title) return
    const frequency: HabitFrequency = form.freqType==="daily"?{type:"daily"}:form.freqType==="weekdays"?{type:"weekdays",days:[1,2,3,4,5]}:form.freqType==="weekly"?{type:"weekly"}:{type:"custom",days:form.customDays}
    const t=nowISO()
    updateProductivity((d)=>{
      if(editing) d.habits=d.habits.map(h=>h.id===editing.id?{...h,title,description:form.description.trim(),frequency,updatedAt:t}:h)
      else d.habits.unshift({id:uid("habit"),title,description:form.description.trim(),frequency,createdAt:t,updatedAt:t,archived:false})
    })
    reset()
  }
  function remove(id:string){ updateProductivity((d)=>{ d.habits=d.habits.filter(h=>h.id!==id); d.habitLogs=d.habitLogs.filter(l=>l.habitId!==id) }) }
  function toggle(habitId:string, date:string){
    if(date>today) return
    updateProductivity((d)=>{
      const existing = d.habitLogs.find(l=>l.habitId===habitId && l.date===date)
      if(existing) existing.completed = !existing.completed
      else d.habitLogs.push({habitId,date,completed:true})
    })
  }
  function toggleDay(day:number){ setForm((f)=>({ ...f, customDays: f.customDays.includes(day)?f.customDays.filter(x=>x!==day):[...f.customDays,day].sort() })) }

  return (
    <Shell title="Habit Tracker" description="Build good habits, check them off each day, and watch your streak grow." action={<Button onClick={()=>{reset();setShowForm(true)}}><Plus className="size-4"/>Add habit</Button>}>
      {showForm && (
        <Panel className="space-y-4">
          <h2 className="text-sm font-semibold">{editing?"Edit habit":"New habit"}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Habit title"><TextInput value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} placeholder="e.g. Read for 30 minutes" /></Field>
            <SelectField label="Frequency" value={form.freqType} onChange={(v)=>setForm({...form,freqType:v as HabitFrequency["type"]})} options={[{value:"daily",label:"Daily"},{value:"weekdays",label:"Weekdays (Mon-Fri)"},{value:"weekly",label:"Weekly"},{value:"custom",label:"Custom days"}]} />
          </div>
          <TextAreaField label="Description" value={form.description} onChange={(v)=>setForm({...form,description:v})} rows={2} />
          {form.freqType==="custom" && (
            <div>
              <p className="mb-2 text-sm font-medium">Select days</p>
              <div className="flex flex-wrap gap-2">{dayNames.map((name,idx)=>(<button key={name} type="button" onClick={()=>toggleDay(idx)} className={`rounded-full px-3 py-1.5 text-xs font-medium border ${form.customDays.includes(idx)?"bg-primary text-primary-foreground border-primary":"border-border text-muted-foreground"}`}>{name}</button>))}</div>
            </div>
          )}
          <div className="flex gap-2"><Button onClick={save} disabled={!form.title.trim()}>{editing?"Save changes":"Add habit"}</Button><Button variant="ghost" onClick={reset}>Cancel</Button></div>
        </Panel>
      )}

      <Panel className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{habits.length} active habits</p>
        <div className="flex gap-2"><Button size="sm" variant={view==="week"?"default":"outline"} onClick={()=>setView("week")}>Week</Button><Button size="sm" variant={view==="month"?"default":"outline"} onClick={()=>setView("month")}>Month</Button></div>
      </Panel>

      {habits.length===0 ? <Empty title="No habits yet" description="Add a habit you want to build and start tracking it today." /> : (
        <div className="space-y-4">
          {habits.map((h)=>{
            const streak = calcStreak(h, data.habitLogs, today)
            const rate = habitCompletionRate(h, data.habitLogs, today)
            const days = view==="week" ? weekDays : monthDays
            return (
              <Panel key={h.id} className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-foreground">{h.title}</h2>
                      <Chip>{freqLabel(h.frequency)}</Chip>
                    </div>
                    {h.description && <p className="mt-1 text-sm text-muted-foreground">{h.description}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={()=>startEdit(h)} aria-label="Edit"><Pencil className="size-4"/></Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={()=>remove(h.id)} aria-label="Delete"><Trash2 className="size-4"/></Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-lg bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Current streak</p><p className="mt-1 flex items-center gap-1 text-lg font-semibold"><Flame className="size-4 text-amber-500"/>{streak.current}</p></div>
                  <div className="rounded-lg bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Longest streak</p><p className="mt-1 text-lg font-semibold">{streak.longest}</p></div>
                  <div className="rounded-lg bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Completed days</p><p className="mt-1 text-lg font-semibold">{rate.done}</p></div>
                  <div className="rounded-lg bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Completion</p><p className="mt-1 text-lg font-semibold">{rate.percent}%</p></div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">{view==="week" ? "This week" : "This month"} (click a due day to mark)</p>
                  <div className={`grid gap-1.5 ${view==="week"?"grid-cols-7":"grid-cols-7 sm:grid-cols-10"}`}>
                    {days.map((date)=>{
                      const due = habitDueOnDate(h, date)
                      const done = habitCompletedOnDate(data.habitLogs, h.id, date)
                      const future = date > today
                      const missed = due && !done && date < today
                      const isToday = date===today
                      return (
                        <button key={date} type="button" disabled={!due || future} onClick={()=>toggle(h.id,date)} title={`${date}${due?"":" (not scheduled)"}${missed?" missed":""}`}
                          className={`flex min-h-[44px] flex-col items-center justify-center rounded-lg border text-[10px] transition-colors ${!due?"border-transparent bg-muted/20 text-muted-foreground/40":"cursor-pointer"} ${due && !done && !future && !missed?"border-border bg-background hover:border-primary/40":""} ${done?"border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400":""} ${missed?"border-destructive/20 bg-destructive/10 text-destructive":""} ${future && due?"border-border bg-muted/20 text-muted-foreground":""} ${isToday?"ring-1 ring-primary/40":""}`}>
                          <span>{new Date(date).getDate()}</span>
                          <span className="hidden sm:inline">{view==="week"?dayNames[new Date(date).getDay()]:""}</span>
                          {done ? <CheckCircle2 className="size-3.5"/> : due && !future ? <Circle className="size-3.5 opacity-40"/> : null}
                        </button>
                      )
                    })}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground"><span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-emerald-500"/>Completed</span><span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-destructive/60"/>Missed</span><span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-muted-foreground/30"/>Not scheduled / future</span></div>
                </div>
              </Panel>
            )
          })}
        </div>
      )}
    </Shell>
  )
}

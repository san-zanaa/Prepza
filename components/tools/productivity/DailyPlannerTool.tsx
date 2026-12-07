"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, CheckCircle2, Circle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useProductivity, updateProductivity, uid, todayISO, nowISO } from "@/lib/productivity/store"
import type { PlanItem, Priority } from "@/lib/productivity/types"
import { addDays, formatDate } from "@/lib/productivity/date"
import { Empty, Field, Panel, SelectField, Shell, TextAreaField, TextInput, Chip } from "./shared"

const priorities: Priority[] = ["low","medium","high"]

export function DailyPlannerTool() {
  const data = useProductivity()
  const [date, setDate] = useState(todayISO())
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<PlanItem | null>(null)
  const [form, setForm] = useState({ title: "", description: "", startTime: "09:00", endTime: "10:00", category: "", priority: "medium" as Priority })

  const locale = "en-US"
  const items = useMemo(() => data.plans.filter((p) => p.date === date).sort((a,b)=>a.startTime.localeCompare(b.startTime) || a.endTime.localeCompare(b.endTime)), [data.plans, date])
  const completed = items.filter((i) => i.completed).length
  const progress = items.length ? Math.round((completed / items.length) * 100) : 0

  const now = new Date()
  const nowHHMM = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`
  const isToday = date === todayISO()

  function reset() { setEditing(null); setForm({ title: "", description: "", startTime: "09:00", endTime: "10:00", category: "", priority: "medium" }); setShowForm(false) }
  function startEdit(p: PlanItem) { setEditing(p); setForm({ title: p.title, description: p.description, startTime: p.startTime, endTime: p.endTime, category: p.category, priority: p.priority }); setShowForm(true) }
  function save() {
    const title = form.title.trim(); if(!title) return
    const t = nowISO()
    updateProductivity((d) => {
      if (editing) d.plans = d.plans.map((p)=>p.id===editing.id?{...p,...form,title,description:form.description.trim(),category:form.category.trim(),updatedAt:t}:p)
      else d.plans.push({ id: uid("plan"), title, description: form.description.trim(), date, startTime: form.startTime, endTime: form.endTime, category: form.category.trim(), priority: form.priority, completed: false, createdAt: t, updatedAt: t })
    })
    reset()
  }
  function toggle(id: string) { updateProductivity((d)=>{ d.plans = d.plans.map((p)=>p.id===id?{...p,completed:!p.completed,updatedAt:nowISO()}:p) }) }
  function remove(id: string) { updateProductivity((d)=>{ d.plans = d.plans.filter((p)=>p.id!==id) }) }

  return (
    <Shell title="Daily Planner" description="Plan your day hour by hour and track what you complete." action={<Button onClick={()=>{reset();setShowForm(true)}}><Plus className="size-4"/>Add activity</Button>}>
      <Panel className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={()=>setDate(addDays(date,-1))} aria-label="Previous day"><ChevronLeft className="size-4"/></Button>
          <div className="min-w-[180px] text-center">
            <p className="text-sm font-semibold text-foreground">{formatDate(date, locale, { weekday:"long", year:"numeric", month:"long", day:"numeric" })}</p>
            {isToday && <p className="text-xs text-primary">Today</p>}
          </div>
          <Button variant="outline" size="icon" onClick={()=>setDate(addDays(date,1))} aria-label="Next day"><ChevronRight className="size-4"/></Button>
          <Button variant="ghost" size="sm" onClick={()=>setDate(todayISO())}>Today</Button>
        </div>
        <div className="text-sm text-muted-foreground">{completed}/{items.length} completed · {progress}% <div className="mt-1 h-2 w-40 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{width:`${progress}%`}}/></div></div>
      </Panel>

      {showForm && (
        <Panel className="space-y-4">
          <h2 className="text-sm font-semibold">{editing?"Edit activity":"New activity"}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title"><TextInput value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} placeholder="Activity title" /></Field>
            <Field label="Category"><TextInput value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} placeholder="e.g. Study" /></Field>
            <Field label="Start time"><TextInput type="time" value={form.startTime} onChange={(e)=>setForm({...form,startTime:e.target.value})} /></Field>
            <Field label="End time"><TextInput type="time" value={form.endTime} onChange={(e)=>setForm({...form,endTime:e.target.value})} /></Field>
            <SelectField label="Priority" value={form.priority} onChange={(v)=>setForm({...form,priority:v as Priority})} options={priorities.map(p=>({value:p,label:p[0].toUpperCase()+p.slice(1)}))} />
          </div>
          <TextAreaField label="Description" value={form.description} onChange={(v)=>setForm({...form,description:v})} />
          <div className="flex gap-2"><Button onClick={save} disabled={!form.title.trim()}>{editing?"Save changes":"Add activity"}</Button><Button variant="ghost" onClick={reset}>Cancel</Button></div>
        </Panel>
      )}

      <Panel>
        {items.length===0 ? <Empty title="No activities planned" description="Add an activity to build your day schedule." /> : (
          <div className="space-y-2">
            {isToday && <div className="flex items-center gap-2 text-xs text-primary"><span className="h-px flex-1 bg-primary/30"/><span>Current time {nowHHMM}</span><span className="h-px flex-1 bg-primary/30"/></div>}
            {items.map((p)=>{
              const current = isToday && nowHHMM >= p.startTime && nowHHMM < p.endTime
              return (
                <div key={p.id} className={`flex items-start gap-3 rounded-xl border p-3 ${current?"border-primary/50 bg-primary/5":"border-border bg-background"}`}>
                  <button type="button" onClick={()=>toggle(p.id)} className="mt-0.5 text-muted-foreground hover:text-primary" aria-label="Toggle complete">
                    {p.completed ? <CheckCircle2 className="size-5 text-emerald-500"/> : <Circle className="size-5"/>}
                  </button>
                  <div className="w-28 shrink-0 text-xs text-muted-foreground"><div className="font-medium text-foreground">{p.startTime} - {p.endTime}</div>{current && <span className="text-primary">Now</span>}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`text-sm font-medium ${p.completed?"line-through text-muted-foreground":"text-foreground"}`}>{p.title}</p>
                      <Chip tone={p.priority==="high"?"red":p.priority==="medium"?"amber":"muted"}>{p.priority}</Chip>
                      {p.category?<Chip>{p.category}</Chip>:null}
                    </div>
                    {p.description && <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>}
                  </div>
                  <div className="flex gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={()=>startEdit(p)} aria-label="Edit"><Pencil className="size-4"/></Button>
                    <Button type="button" variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={()=>remove(p.id)} aria-label="Delete"><Trash2 className="size-4"/></Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Panel>
    </Shell>
  )
}

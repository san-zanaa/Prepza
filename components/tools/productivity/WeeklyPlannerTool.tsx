"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, CheckCircle2, Circle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useProductivity, updateProductivity, uid, todayISO, nowISO } from "@/lib/productivity/store"
import type { PlanItem, Priority } from "@/lib/productivity/types"
import { addDays, startOfWeek, formatDate } from "@/lib/productivity/date"
import { Field, Panel, SelectField, Shell, TextAreaField, TextInput } from "./shared"

const priorities: Priority[] = ["low","medium","high"]

export function WeeklyPlannerTool() {
  const data = useProductivity()
  const [anchor, setAnchor] = useState(todayISO())
  const weekStart = startOfWeek(anchor, 1)
  const days = Array.from({length:7}, (_,i)=>addDays(weekStart,i))
  const today = todayISO()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<PlanItem | null>(null)
  const [form, setForm] = useState({ title:"", description:"", date: today, startTime:"09:00", endTime:"10:00", category:"", priority:"medium" as Priority })

  const weekItems = useMemo(()=>data.plans.filter((p)=>p.date>=days[0] && p.date<=days[6]),[data.plans, days])
  const completed = weekItems.filter((i)=>i.completed).length
  const progress = weekItems.length?Math.round((completed/weekItems.length)*100):0

  function reset(){ setEditing(null); setForm({ title:"", description:"", date: today, startTime:"09:00", endTime:"10:00", category:"", priority:"medium"}); setShowForm(false) }
  function openNew(date:string){ reset(); setForm((f)=>({...f,date})); setShowForm(true) }
  function startEdit(p:PlanItem){ setEditing(p); setForm({ title:p.title,description:p.description,date:p.date,startTime:p.startTime,endTime:p.endTime,category:p.category,priority:p.priority}); setShowForm(true) }
  function save(){ const title=form.title.trim(); if(!title) return; const t=nowISO(); updateProductivity((d)=>{ if(editing) d.plans=d.plans.map(p=>p.id===editing.id?{...p,...form,title,description:form.description.trim(),category:form.category.trim(),updatedAt:t}:p); else d.plans.push({id:uid("plan"),title,description:form.description.trim(),date:form.date,startTime:form.startTime,endTime:form.endTime,category:form.category.trim(),priority:form.priority,completed:false,createdAt:t,updatedAt:t}); }); reset() }
  function toggle(id:string){ updateProductivity((d)=>{ d.plans=d.plans.map(p=>p.id===id?{...p,completed:!p.completed,updatedAt:nowISO()}:p) }) }
  function remove(id:string){ updateProductivity((d)=>{ d.plans=d.plans.filter(p=>p.id!==id) }) }

  return (
    <Shell title="Weekly Planner" description="Plan your week and keep track of what matters each day." action={<Button onClick={()=>openNew(today)}><Plus className="size-4"/>Add activity</Button>}>
      <Panel className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={()=>setAnchor(addDays(weekStart,-7))} aria-label="Previous week"><ChevronLeft className="size-4"/></Button>
          <p className="text-sm font-semibold">{formatDate(days[0],"en-US",{month:"short",day:"numeric"})} - {formatDate(days[6],"en-US",{month:"short",day:"numeric",year:"numeric"})}</p>
          <Button variant="outline" size="icon" onClick={()=>setAnchor(addDays(weekStart,7))} aria-label="Next week"><ChevronRight className="size-4"/></Button>
          <Button variant="ghost" size="sm" onClick={()=>setAnchor(todayISO())}>This week</Button>
        </div>
        <div className="text-sm text-muted-foreground">{completed}/{weekItems.length} completed · {progress}%</div>
      </Panel>

      {showForm && (
        <Panel className="space-y-4">
          <h2 className="text-sm font-semibold">{editing?"Edit activity":"New activity"}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title"><TextInput value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} /></Field>
            <Field label="Date"><TextInput type="date" value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})} /></Field>
            <Field label="Start time"><TextInput type="time" value={form.startTime} onChange={(e)=>setForm({...form,startTime:e.target.value})} /></Field>
            <Field label="End time"><TextInput type="time" value={form.endTime} onChange={(e)=>setForm({...form,endTime:e.target.value})} /></Field>
            <Field label="Category"><TextInput value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} /></Field>
            <SelectField label="Priority" value={form.priority} onChange={(v)=>setForm({...form,priority:v as Priority})} options={priorities.map(p=>({value:p,label:p[0].toUpperCase()+p.slice(1)}))} />
          </div>
          <TextAreaField label="Description" value={form.description} onChange={(v)=>setForm({...form,description:v})} />
          <div className="flex gap-2"><Button onClick={save} disabled={!form.title.trim()}>{editing?"Save changes":"Add activity"}</Button><Button variant="ghost" onClick={reset}>Cancel</Button></div>
        </Panel>
      )}

      <div className="grid gap-3 lg:grid-cols-7">
        {days.map((day)=>{
          const items = data.plans.filter((p)=>p.date===day).sort((a,b)=>a.startTime.localeCompare(b.startTime))
          const isToday = day===today
          return (
            <Panel key={day} className={`min-w-0 ${isToday?"ring-1 ring-primary/40":""}`}>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-wide ${isToday?"text-primary":"text-muted-foreground"}`}>{formatDate(day,"en-US",{weekday:"short"})}</p>
                  <p className="text-sm font-medium text-foreground">{formatDate(day,"en-US",{day:"numeric",month:"short"})}</p>
                </div>
                <Button variant="ghost" size="icon" className="size-8" onClick={()=>openNew(day)} aria-label="Add"><Plus className="size-4"/></Button>
              </div>
              <div className="space-y-2">
                {items.length===0 ? <p className="text-xs text-muted-foreground">No plans</p> : items.map((p)=>(
                  <div key={p.id} className="rounded-lg border border-border bg-background p-2">
                    <div className="flex items-start gap-1.5">
                      <button type="button" onClick={()=>toggle(p.id)} className="mt-0.5 text-muted-foreground hover:text-primary" aria-label="Toggle">{p.completed?<CheckCircle2 className="size-4 text-emerald-500"/>:<Circle className="size-4"/>}</button>
                      <div className="min-w-0 flex-1">
                        <p className={`truncate text-xs font-medium ${p.completed?"line-through text-muted-foreground":"text-foreground"}`}>{p.title}</p>
                        <p className="text-[11px] text-muted-foreground">{p.startTime}-{p.endTime}</p>
                      </div>
                    </div>
                    <div className="mt-1 flex gap-1 justify-end">
                      <button type="button" onClick={()=>startEdit(p)} className="text-muted-foreground hover:text-foreground" aria-label="Edit"><Pencil className="size-3.5"/></button>
                      <button type="button" onClick={()=>remove(p.id)} className="text-muted-foreground hover:text-destructive" aria-label="Delete"><Trash2 className="size-3.5"/></button>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )
        })}
      </div>
    </Shell>
  )
}

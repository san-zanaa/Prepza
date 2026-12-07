"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useProductivity, updateProductivity, uid, todayISO, nowISO } from "@/lib/productivity/store"
import type { PlanItem, Priority } from "@/lib/productivity/types"
import { daysInMonth, formatDate, monthLabel, toISODate } from "@/lib/productivity/date"
import { Empty, Field, Panel, SelectField, Shell, TextAreaField, TextInput } from "./shared"

const priorities: Priority[] = ["low","medium","high"]

export function MonthlyPlannerTool() {
  const data = useProductivity()
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selected, setSelected] = useState(todayISO())
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<PlanItem | null>(null)
  const [form, setForm] = useState({ title:"", description:"", date:selected, startTime:"09:00", endTime:"10:00", category:"", priority:"medium" as Priority })

  const first = new Date(year, month, 1)
  const startOffset = (first.getDay() + 6) % 7 // Monday start
  const total = daysInMonth(year, month)
  const cells: (string|null)[] = []
  for (let i=0;i<startOffset;i++) cells.push(null)
  for (let d=1; d<=total; d++) cells.push(toISODate(new Date(year,month,d)))
  while (cells.length % 7 !== 0) cells.push(null)

  const monthItems = useMemo(()=>data.plans.filter((p)=>{ const d=new Date(p.date); return d.getFullYear()===year && d.getMonth()===month }),[data.plans,year,month])
  const selectedItems = useMemo(()=>data.plans.filter((p)=>p.date===selected).sort((a,b)=>a.startTime.localeCompare(b.startTime)),[data.plans,selected])
  const tasksDue = useMemo(()=>data.tasks.filter((t)=>t.dueDate===selected),[data.tasks,selected])
  const upcomingDeadlines = useMemo(()=>data.tasks.filter((t)=>t.status==="pending" && t.dueDate && t.dueDate>=todayISO()).sort((a,b)=>(a.dueDate+a.dueTime).localeCompare(b.dueDate+b.dueTime)).slice(0,5),[data.tasks])

  function nav(delta:number){ const d=new Date(year,month+delta,1); setYear(d.getFullYear()); setMonth(d.getMonth()) }
  function reset(){ setEditing(null); setForm({ title:"", description:"", date:selected, startTime:"09:00", endTime:"10:00", category:"", priority:"medium"}); setShowForm(false) }
  function openNew(date:string){ setSelected(date); setEditing(null); setForm({ title:"", description:"", date, startTime:"09:00", endTime:"10:00", category:"", priority:"medium"}); setShowForm(true) }
  function startEdit(p:PlanItem){ setEditing(p); setForm({ title:p.title, description:p.description, date:p.date, startTime:p.startTime, endTime:p.endTime, category:p.category, priority:p.priority}); setShowForm(true) }
  function save(){ const title=form.title.trim(); if(!title) return; const t=nowISO(); updateProductivity((d)=>{ if(editing) d.plans=d.plans.map(p=>p.id===editing.id?{...p,...form,title,description:form.description.trim(),category:form.category.trim(),updatedAt:t}:p); else d.plans.push({id:uid("plan"),title,description:form.description.trim(),date:form.date,startTime:form.startTime,endTime:form.endTime,category:form.category.trim(),priority:form.priority,completed:false,createdAt:t,updatedAt:t}); }); reset() }
  function remove(id:string){ updateProductivity((d)=>{ d.plans=d.plans.filter(p=>p.id!==id) }) }

  const weekDays = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
  const today = todayISO()

  return (
    <Shell title="Monthly Planner" description="See your month at a glance and plan tasks and activities by date." action={<Button onClick={()=>openNew(selected)}><Plus className="size-4"/>Add item</Button>}>
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel>
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={()=>nav(-1)} aria-label="Previous month"><ChevronLeft className="size-4"/></Button>
              <h2 className="min-w-[160px] text-center text-sm font-semibold">{monthLabel(year,month,"en-US")}</h2>
              <Button variant="outline" size="icon" onClick={()=>nav(1)} aria-label="Next month"><ChevronRight className="size-4"/></Button>
            </div>
            <Button variant="ghost" size="sm" onClick={()=>{setYear(now.getFullYear());setMonth(now.getMonth());setSelected(todayISO())}}>Today</Button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
            {weekDays.map((d)=><div key={d} className="py-2">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((iso, idx)=>{
              if(!iso) return <div key={`e-${idx}`} className="min-h-[84px] rounded-lg bg-muted/30 p-1" />
              const items = monthItems.filter((p)=>p.date===iso)
              const due = data.tasks.filter((t)=>t.dueDate===iso)
              const isToday = iso===today
              const isSel = iso===selected
              return (
                <button key={iso} type="button" onClick={()=>setSelected(iso)} className={`min-h-[84px] rounded-lg border p-1.5 text-left transition-colors ${isSel?"border-primary bg-primary/5":"border-border bg-background hover:border-primary/40"} ${isToday?"ring-1 ring-primary/40":""}`}>
                  <div className={`text-xs font-medium ${isToday?"text-primary":"text-foreground"}`}>{new Date(iso).getDate()}</div>
                  <div className="mt-1 space-y-1">
                    {items.slice(0,2).map((p)=><div key={p.id} className="truncate rounded bg-primary/10 px-1 py-0.5 text-[10px] text-primary">{p.title}</div>)}
                    {due.slice(0,1).map((t)=><div key={t.id} className="truncate rounded bg-amber-500/10 px-1 py-0.5 text-[10px] text-amber-700 dark:text-amber-400">Task: {t.title}</div>)}
                    {(items.length + due.length) > 3 && <div className="text-[10px] text-muted-foreground">+{items.length + due.length - 3} more</div>}
                  </div>
                </button>
              )
            })}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">{formatDate(selected,"en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</h2>
              <Button size="sm" variant="outline" onClick={()=>openNew(selected)}><Plus className="size-4"/>Add</Button>
            </div>
            {showForm && (
              <div className="mb-4 space-y-3 rounded-xl border border-border bg-muted/20 p-3">
                <Field label="Title"><TextInput value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} /></Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Date"><TextInput type="date" value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})} /></Field>
                  <Field label="Category"><TextInput value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} /></Field>
                  <Field label="Start"><TextInput type="time" value={form.startTime} onChange={(e)=>setForm({...form,startTime:e.target.value})} /></Field>
                  <Field label="End"><TextInput type="time" value={form.endTime} onChange={(e)=>setForm({...form,endTime:e.target.value})} /></Field>
                </div>
                <SelectField label="Priority" value={form.priority} onChange={(v)=>setForm({...form,priority:v as Priority})} options={priorities.map(p=>({value:p,label:p[0].toUpperCase()+p.slice(1)}))} />
                <TextAreaField label="Description" value={form.description} onChange={(v)=>setForm({...form,description:v})} rows={2} />
                <div className="flex gap-2"><Button size="sm" onClick={save} disabled={!form.title.trim()}>{editing?"Save":"Add"}</Button><Button size="sm" variant="ghost" onClick={reset}>Cancel</Button></div>
              </div>
            )}
            {selectedItems.length===0 && tasksDue.length===0 ? <Empty title="No items for this date" description="Add an activity or task for this day." /> : (
              <div className="space-y-2">
                {selectedItems.map((p)=>(
                  <div key={p.id} className="rounded-lg border border-border bg-background p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-foreground">{p.title}</p>
                        <p className="text-xs text-muted-foreground">{p.startTime} - {p.endTime}{p.category?` · ${p.category}`:""}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={()=>startEdit(p)} className="text-muted-foreground hover:text-foreground" aria-label="Edit"><Pencil className="size-4"/></button>
                        <button onClick={()=>remove(p.id)} className="text-muted-foreground hover:text-destructive" aria-label="Delete"><Trash2 className="size-4"/></button>
                      </div>
                    </div>
                  </div>
                ))}
                {tasksDue.map((t)=>(<div key={t.id} className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3"><p className="text-sm font-medium">{t.title}</p><p className="text-xs text-muted-foreground">Task due {t.dueTime || "today"} · {t.status}</p></div>))}
              </div>
            )}
          </Panel>

          <Panel>
            <h2 className="mb-3 text-sm font-semibold">Upcoming deadlines</h2>
            {upcomingDeadlines.length===0 ? <p className="text-sm text-muted-foreground">No upcoming task deadlines.</p> : (
              <div className="space-y-2">{upcomingDeadlines.map((t)=>(<div key={t.id} className="flex items-center justify-between gap-2 text-sm"><span className="truncate text-foreground">{t.title}</span><span className="shrink-0 text-xs text-muted-foreground">{t.dueDate}</span></div>))}</div>
            )}
          </Panel>
        </div>
      </div>
    </Shell>
  )
}

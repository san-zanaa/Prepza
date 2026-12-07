"use client"

import { useMemo, useState } from "react"
import { Bell, Plus, Pencil, Trash2, CheckCircle2, AlarmClock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useProductivity, updateProductivity, uid, todayISO, nowISO } from "@/lib/productivity/store"
import type { Reminder, Priority, ReminderRepeat } from "@/lib/productivity/types"
import { formatDate, nextReminderOccurrence } from "@/lib/productivity/date"
import { Chip, Empty, Field, Panel, SelectField, Shell, TextAreaField, TextInput } from "./shared"

const priorities: Priority[] = ["low","medium","high"]
const repeats: {value:ReminderRepeat;label:string}[] = [{value:"none",label:"One-time"},{value:"daily",label:"Daily"},{value:"weekly",label:"Weekly"},{value:"monthly",label:"Monthly"},{value:"custom",label:"Custom weekdays"}]
const dayNames=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]

export function ReminderManagerTool() {
  const data = useProductivity()
  const today = todayISO()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Reminder | null>(null)
  const [filter, setFilter] = useState<"upcoming"|"completed"|"pastdue"|"all">("upcoming")
  const [q, setQ] = useState("")
  const [notifStatus, setNotifStatus] = useState<string>("")
  const [form, setForm] = useState({ title:"", description:"", date:today, time:"09:00", category:"", priority:"medium" as Priority, repeat:"none" as ReminderRepeat, customDays:[1,2,3,4,5] as number[] })

  function reset(){ setEditing(null); setForm({ title:"", description:"", date:today, time:"09:00", category:"", priority:"medium", repeat:"none", customDays:[1,2,3,4,5]}); setShowForm(false) }
  function startEdit(r:Reminder){ setEditing(r); setForm({ title:r.title, description:r.description, date:r.date, time:r.time, category:r.category, priority:r.priority, repeat:r.repeat, customDays:r.customDays }); setShowForm(true) }
  function save(){ const title=form.title.trim(); if(!title) return; const t=nowISO(); updateProductivity((d)=>{ if(editing) d.reminders=d.reminders.map(r=>r.id===editing.id?{...r,...form,title,description:form.description.trim(),category:form.category.trim(),updatedAt:t}:r); else d.reminders.unshift({id:uid("rem"),title,description:form.description.trim(),date:form.date,time:form.time,category:form.category.trim(),priority:form.priority,repeat:form.repeat,customDays:form.customDays,completed:false,snoozedUntil:null,notifiedAt:null,createdAt:t,updatedAt:t}); }); reset() }
  function remove(id:string){ updateProductivity((d)=>{ d.reminders=d.reminders.filter(r=>r.id!==id) }) }
  function toggleDone(id:string){ updateProductivity((d)=>{ d.reminders=d.reminders.map(r=>r.id===id?{...r,completed:!r.completed,updatedAt:nowISO()}:r) }) }
  function snooze(id:string, minutes:number){ const until=new Date(Date.now()+minutes*60000).toISOString(); updateProductivity((d)=>{ d.reminders=d.reminders.map(r=>r.id===id?{...r,snoozedUntil:until,updatedAt:nowISO()}:r) }) }
  function toggleDay(day:number){ setForm(f=>({...f,customDays:f.customDays.includes(day)?f.customDays.filter(x=>x!==day):[...f.customDays,day].sort()})) }

  async function enableNotifications(){
    if(!("Notification" in window)) { setNotifStatus("Browser notifications are not supported on this device."); return }
    const perm = await Notification.requestPermission()
    if (perm === "granted") { setNotifStatus("Notifications enabled. Reminders can notify while this page is open."); new Notification("Prepza reminders enabled", { body: "You'll see reminder notifications while Prepza is open." }) }
    else if (perm === "denied") setNotifStatus("Notification permission was denied. You can still use in-app reminders.")
    else setNotifStatus("Notification permission was not granted.")
  }

  const items = useMemo(()=>{
    const term=q.trim().toLowerCase()
    return data.reminders.filter((r)=>{
      if(term && !`${r.title} ${r.description} ${r.category}`.toLowerCase().includes(term)) return false
      const pastDue = !r.completed && r.repeat==="none" && (r.date < today || (r.date===today && r.time < new Date().toTimeString().slice(0,5)))
      if(filter==="completed") return r.completed
      if(filter==="pastdue") return pastDue
      if(filter==="upcoming") return !r.completed && !pastDue
      return true
    }).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
  },[data.reminders,filter,q,today])

  return (
    <Shell title="Reminder Manager" description="Set reminders for important tasks and events. Notifications work while this page is open and permission is granted." action={<Button onClick={()=>{reset();setShowForm(true)}}><Plus className="size-4"/>Add reminder</Button>}>
      <Panel className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">Browser notifications</p>
          <p className="text-xs text-muted-foreground">Optional. We only ask when you click enable.</p>
          {notifStatus && <p className="mt-1 text-xs text-muted-foreground">{notifStatus}</p>}
        </div>
        <Button variant="outline" onClick={enableNotifications}><Bell className="size-4"/>Enable notifications</Button>
      </Panel>

      {showForm && (
        <Panel className="space-y-4">
          <h2 className="text-sm font-semibold">{editing?"Edit reminder":"New reminder"}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title"><TextInput value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} placeholder="Reminder title" /></Field>
            <Field label="Category"><TextInput value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} placeholder="e.g. Study" /></Field>
            <Field label="Date"><TextInput type="date" value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})} /></Field>
            <Field label="Time"><TextInput type="time" value={form.time} onChange={(e)=>setForm({...form,time:e.target.value})} /></Field>
            <SelectField label="Priority" value={form.priority} onChange={(v)=>setForm({...form,priority:v as Priority})} options={priorities.map(p=>({value:p,label:p[0].toUpperCase()+p.slice(1)}))} />
            <SelectField label="Repeat" value={form.repeat} onChange={(v)=>setForm({...form,repeat:v as ReminderRepeat})} options={repeats} />
          </div>
          {form.repeat==="custom" && <div><p className="mb-2 text-sm font-medium">Repeat on</p><div className="flex flex-wrap gap-2">{dayNames.map((name,idx)=>(<button key={name} type="button" onClick={()=>toggleDay(idx)} className={`rounded-full px-3 py-1.5 text-xs font-medium border ${form.customDays.includes(idx)?"bg-primary text-primary-foreground border-primary":"border-border text-muted-foreground"}`}>{name}</button>))}</div></div>}
          <TextAreaField label="Description" value={form.description} onChange={(v)=>setForm({...form,description:v})} />
          <div className="flex gap-2"><Button onClick={save} disabled={!form.title.trim()}>{editing?"Save changes":"Add reminder"}</Button><Button variant="ghost" onClick={reset}>Cancel</Button></div>
        </Panel>
      )}

      <Panel className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search reminders..." className="min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm sm:max-w-xs" />
          <div className="flex flex-wrap gap-2">{(["upcoming","completed","pastdue","all"] as const).map(f=><Button key={f} size="sm" variant={filter===f?"default":"outline"} onClick={()=>setFilter(f)}>{f==="pastdue"?"Past due":f[0].toUpperCase()+f.slice(1)}</Button>)}</div>
        </div>
        {items.length===0 ? <Empty title="No reminders" description="Create a reminder to stay on track." /> : (
          <div className="space-y-2">
            {items.map((r)=>{
              const next = nextReminderOccurrence(r, today)
              const pastDue = !r.completed && r.repeat==="none" && (r.date < today || (r.date===today && r.time < new Date().toTimeString().slice(0,5)))
              return (
                <div key={r.id} className="rounded-xl border border-border bg-background p-3 sm:p-4">
                  <div className="flex items-start gap-3">
                    <button type="button" onClick={()=>toggleDone(r.id)} className="mt-0.5 text-muted-foreground hover:text-primary" aria-label="Toggle done">{r.completed?<CheckCircle2 className="size-5 text-emerald-500"/>:<AlarmClock className="size-5"/>}</button>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2"><p className={`text-sm font-medium ${r.completed?"line-through text-muted-foreground":"text-foreground"}`}>{r.title}</p><Chip tone={r.priority==="high"?"red":r.priority==="medium"?"amber":"muted"}>{r.priority}</Chip><Chip>{r.repeat==="none"?"One-time":r.repeat}</Chip>{pastDue && <Chip tone="red">Past due</Chip>}</div>
                      {r.description && <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>}
                      <p className="mt-1 text-xs text-muted-foreground">{formatDate(r.date,"en-US")} {r.time}{r.category?` · ${r.category}`:""}{next && r.repeat!=="none"?` · Next: ${next}`:""}{r.snoozedUntil?` · Snoozed until ${new Date(r.snoozedUntil).toLocaleString()}`:""}</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {!r.completed && <Button variant="ghost" size="sm" onClick={()=>snooze(r.id,10)}>Snooze 10m</Button>}
                      <Button variant="ghost" size="icon" onClick={()=>startEdit(r)} aria-label="Edit"><Pencil className="size-4"/></Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={()=>remove(r.id)} aria-label="Delete"><Trash2 className="size-4"/></Button>
                    </div>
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

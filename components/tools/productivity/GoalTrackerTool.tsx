"use client"

import { useMemo, useState } from "react"
import { Plus, Pencil, Trash2, CheckCircle2, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useProductivity, updateProductivity, uid, todayISO, nowISO } from "@/lib/productivity/store"
import type { Goal, Priority } from "@/lib/productivity/types"
import { Chip, Empty, Field, Panel, SelectField, Shell, TextAreaField, TextInput } from "./shared"

const priorities: Priority[] = ["low","medium","high"]

function goalProgress(g: Goal) {
  if (g.milestones.length > 0) {
    const done = g.milestones.filter((m)=>m.done).length
    return Math.round((done / g.milestones.length) * 100)
  }
  return Math.max(0, Math.min(100, g.progress))
}

export function GoalTrackerTool() {
  const data = useProductivity()
  const today = todayISO()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Goal | null>(null)
  const [filter, setFilter] = useState<"active"|"completed"|"overdue"|"all">("active")
  const [form, setForm] = useState({ title:"", description:"", category:"", startDate:today, targetDate:"", priority:"medium" as Priority, milestonesText:"", progress:0 })

  function reset(){ setEditing(null); setForm({ title:"", description:"", category:"", startDate:today, targetDate:"", priority:"medium", milestonesText:"", progress:0}); setShowForm(false) }
  function startEdit(g:Goal){ setEditing(g); setForm({ title:g.title, description:g.description, category:g.category, startDate:g.startDate, targetDate:g.targetDate, priority:g.priority, milestonesText:"", progress:g.progress}); setShowForm(true) }
  function save(){
    const title=form.title.trim(); if(!title) return
    const t=nowISO()
    updateProductivity((d)=>{
      if(editing) d.goals=d.goals.map(g=>g.id===editing.id?{...g,title,description:form.description.trim(),category:form.category.trim(),startDate:form.startDate,targetDate:form.targetDate,priority:form.priority,progress:form.progress,updatedAt:t}:g)
      else {
        const milestones=form.milestonesText.split("\n").map(s=>s.trim()).filter(Boolean).map(title=>({id:uid("ms"),title,done:false}))
        d.goals.unshift({id:uid("goal"),title,description:form.description.trim(),category:form.category.trim(),startDate:form.startDate,targetDate:form.targetDate,priority:form.priority,milestones,progress:form.progress,status:"active",createdAt:t,updatedAt:t,completedAt:null})
      }
    }); reset()
  }
  function remove(id:string){ updateProductivity((d)=>{ d.goals=d.goals.filter(g=>g.id!==id) }) }
  function toggleMilestone(goalId:string, msId:string){ updateProductivity((d)=>{ d.goals=d.goals.map(g=>{ if(g.id!==goalId) return g; const milestones=g.milestones.map(m=>m.id===msId?{...m,done:!m.done}:m); const allDone=milestones.length>0 && milestones.every(m=>m.done); return {...g,milestones,status:allDone?"completed":g.status==="completed"?"active":g.status,completedAt:allDone?nowISO():g.completedAt,updatedAt:nowISO()} }) }) }
  function addMilestone(goalId:string, title:string){ const t=title.trim(); if(!t) return; updateProductivity((d)=>{ d.goals=d.goals.map(g=>g.id===goalId?{...g,milestones:[...g.milestones,{id:uid("ms"),title:t,done:false}],status:"active",updatedAt:nowISO()}:g) }) }
  function setProgress(goalId:string, progress:number){ updateProductivity((d)=>{ d.goals=d.goals.map(g=>g.id===goalId?{...g,progress:Math.max(0,Math.min(100,progress)),status:progress>=100?"completed":"active",completedAt:progress>=100?nowISO():null,updatedAt:nowISO()}:g) }) }
  function toggleDone(goalId:string){ updateProductivity((d)=>{ d.goals=d.goals.map(g=>g.id===goalId?{...g,status:g.status==="completed"?"active":"completed",completedAt:g.status==="completed"?null:nowISO(),updatedAt:nowISO()}:g) }) }

  const items = useMemo(()=>{
    return data.goals.filter((g)=>{
      const overdue = g.status!=="completed" && !!g.targetDate && g.targetDate < today
      if(filter==="active") return g.status==="active" && !overdue
      if(filter==="completed") return g.status==="completed"
      if(filter==="overdue") return overdue
      return true
    })
  },[data.goals,filter,today])

  return (
    <Shell title="Goal Tracker" description="Set meaningful goals, break them into milestones, and track your progress." action={<Button onClick={()=>{reset();setShowForm(true)}}><Plus className="size-4"/>Add goal</Button>}>
      {showForm && (
        <Panel className="space-y-4">
          <h2 className="text-sm font-semibold">{editing?"Edit goal":"New goal"}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Goal title"><TextInput value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} placeholder="e.g. Learn React" /></Field>
            <Field label="Category"><TextInput value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} placeholder="e.g. Career" /></Field>
            <Field label="Start date"><TextInput type="date" value={form.startDate} onChange={(e)=>setForm({...form,startDate:e.target.value})} /></Field>
            <Field label="Target date"><TextInput type="date" value={form.targetDate} onChange={(e)=>setForm({...form,targetDate:e.target.value})} /></Field>
            <SelectField label="Priority" value={form.priority} onChange={(v)=>setForm({...form,priority:v as Priority})} options={priorities.map(p=>({value:p,label:p[0].toUpperCase()+p.slice(1)}))} />
            {!editing && <Field label="Initial progress (%)"><TextInput type="number" min={0} max={100} value={form.progress} onChange={(e)=>setForm({...form,progress:Number(e.target.value)})} /></Field>}
          </div>
          <TextAreaField label="Description" value={form.description} onChange={(v)=>setForm({...form,description:v})} />
          {!editing && <TextAreaField label="Milestones (one per line)" value={form.milestonesText} onChange={(v)=>setForm({...form,milestonesText:v})} placeholder="Complete basics&#10;Build a project" />}
          <div className="flex gap-2"><Button onClick={save} disabled={!form.title.trim()}>{editing?"Save changes":"Add goal"}</Button><Button variant="ghost" onClick={reset}>Cancel</Button></div>
        </Panel>
      )}

      <Panel className="flex flex-wrap gap-2">{(["active","completed","overdue","all"] as const).map(f=><Button key={f} size="sm" variant={filter===f?"default":"outline"} onClick={()=>setFilter(f)}>{f[0].toUpperCase()+f.slice(1)}</Button>)}</Panel>

      {items.length===0 ? <Empty title="No goals here" description="Create a goal and break it into milestones to start tracking progress." /> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((g)=>{
            const pct = goalProgress(g)
            const overdue = g.status!=="completed" && !!g.targetDate && g.targetDate < today
            const daysLeft = g.targetDate ? Math.ceil((new Date(g.targetDate).getTime() - new Date(today).getTime())/86400000) : null
            return (
              <Panel key={g.id} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold">{g.title}</h2>
                      <Chip tone={g.status==="completed"?"green":overdue?"red":"brand"}>{g.status==="completed"?"Completed":overdue?"Overdue":"Active"}</Chip>
                      <Chip tone={g.priority==="high"?"red":g.priority==="medium"?"amber":"muted"}>{g.priority}</Chip>
                    </div>
                    {g.description && <p className="mt-1 text-sm text-muted-foreground">{g.description}</p>}
                    <p className="mt-1 text-xs text-muted-foreground">{g.category?`${g.category} · `:""}{g.targetDate?`Target: ${g.targetDate}`:"No target date"}{daysLeft!==null && g.status!=="completed" ? (daysLeft>=0?` · ${daysLeft} days left`:` · ${Math.abs(daysLeft)} days overdue`) : ""}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={()=>toggleDone(g.id)} aria-label="Toggle complete">{g.status==="completed"?<CheckCircle2 className="size-4 text-emerald-500"/>:<Target className="size-4"/>}</Button>
                    <Button variant="ghost" size="icon" onClick={()=>startEdit(g)} aria-label="Edit"><Pencil className="size-4"/></Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={()=>remove(g.id)} aria-label="Delete"><Trash2 className="size-4"/></Button>
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>Progress</span><span>{pct}%</span></div>
                  <div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary transition-all" style={{width:`${pct}%`}} /></div>
                </div>
                {g.milestones.length===0 ? (
                  <div className="flex items-center gap-2">
                    <input type="range" min={0} max={100} value={g.progress} onChange={(e)=>setProgress(g.id, Number(e.target.value))} className="w-full accent-[var(--primary)]" />
                    <span className="text-xs text-muted-foreground w-10">{g.progress}%</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {g.milestones.map((m)=>(
                      <label key={m.id} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={m.done} onChange={()=>toggleMilestone(g.id,m.id)} className="size-4 accent-[var(--primary)]" />
                        <span className={m.done?"line-through text-muted-foreground":"text-foreground"}>{m.title}</span>
                      </label>
                    ))}
                    <AddMilestone onAdd={(title)=>addMilestone(g.id,title)} />
                  </div>
                )}
              </Panel>
            )
          })}
        </div>
      )}
    </Shell>
  )
}

function AddMilestone({ onAdd }: { onAdd:(title:string)=>void }) {
  const [v,setV]=useState("")
  return <div className="flex gap-2"><input value={v} onChange={(e)=>setV(e.target.value)} placeholder="Add milestone..." className="min-h-9 flex-1 rounded-lg border border-border bg-background px-3 text-sm" /><Button size="sm" variant="outline" onClick={()=>{onAdd(v);setV("")}} disabled={!v.trim()}>Add</Button></div>
}

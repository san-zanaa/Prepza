"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Plus, Pencil, Trash2, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useProductivity, updateProductivity, uid, nowISO } from "@/lib/productivity/store"
import type { CountdownEvent } from "@/lib/productivity/types"
import { countdownParts } from "@/lib/productivity/date"
import { Chip, Empty, Field, Panel, Shell, TextAreaField, TextInput } from "./shared"

function Box({ v, label }: { v: number; label: string }) {
  return (
    <div className="min-w-[64px] rounded-lg bg-muted/50 px-3 py-2 text-center">
      <div className="text-xl font-semibold tabular-nums text-foreground">{v}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  )
}

function Countdown({ target }: { target: string }) {
  const [, setTick] = useState(0)
  useEffect(() => { const id = setInterval(() => setTick((t) => t + 1), 1000); return () => clearInterval(id) }, [])
  const p = countdownParts(target)
  if (p.past) return <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Event time reached 🎉</p>
  return <div className="flex flex-wrap gap-2"><Box v={p.days} label="Days" /><Box v={p.hours} label="Hours" /><Box v={p.minutes} label="Minutes" /><Box v={p.seconds} label="Seconds" /></div>
}

export function EventCountdownTool() {
  const data = useProductivity()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<CountdownEvent | null>(null)
  const [form, setForm] = useState({ title:"", description:"", dateTime:"", category:"", imageDataUrl:"" as string | null, favorite:false })
  const [now, setNow] = useState(0)
  useEffect(() => { const id = window.setTimeout(() => setNow(Date.now()), 0); return () => window.clearTimeout(id) }, [])

  function reset(){ setEditing(null); setForm({ title:"", description:"", dateTime:"", category:"", imageDataUrl:null, favorite:false }); setShowForm(false) }
  function startEdit(e:CountdownEvent){ setEditing(e); setForm({ title:e.title, description:e.description, dateTime:e.dateTime.slice(0,16), category:e.category, imageDataUrl:e.imageDataUrl, favorite:e.favorite }); setShowForm(true) }
  function save(){ const title=form.title.trim(); if(!title || !form.dateTime) return; const t=nowISO(); updateProductivity((d)=>{ if(editing) d.events=d.events.map(ev=>ev.id===editing.id?{...ev,...form,title,description:form.description.trim(),category:form.category.trim(),updatedAt:t}:ev); else d.events.unshift({id:uid("evt"),title,description:form.description.trim(),dateTime:form.dateTime,category:form.category.trim(),imageDataUrl:form.imageDataUrl,favorite:form.favorite,createdAt:t,updatedAt:t}); }); reset() }
  function remove(id:string){ updateProductivity((d)=>{ d.events=d.events.filter(e=>e.id!==id) }) }
  function toggleFav(id:string){ updateProductivity((d)=>{ d.events=d.events.map(e=>e.id===id?{...e,favorite:!e.favorite,updatedAt:nowISO()}:e) }) }
  function onImage(file: File | null){ if(!file){ setForm(f=>({...f,imageDataUrl:null})); return } const reader=new FileReader(); reader.onload=()=>setForm(f=>({...f,imageDataUrl:String(reader.result||"")})); reader.readAsDataURL(file) }

  const sorted = useMemo(()=>[...data.events].sort((a,b)=>new Date(a.dateTime).getTime()-new Date(b.dateTime).getTime()),[data.events])
  const upcoming = sorted.filter(e=> now > 0 ? new Date(e.dateTime).getTime()>=now : true)
  const past = sorted.filter(e=> now > 0 ? new Date(e.dateTime).getTime()<now : false).reverse()
  const nearestId = upcoming[0]?.id

  function card(e:CountdownEvent){
    const isNearest = e.id===nearestId
    return (
      <Panel key={e.id} className={`space-y-3 ${isNearest?"ring-1 ring-primary/40":""}`}>
        {e.imageDataUrl && <Image src={e.imageDataUrl} alt="" width={800} height={320} unoptimized className="h-40 w-full rounded-lg object-cover border border-border" />}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2"><h2 className="text-base font-semibold">{e.title}</h2>{isNearest && <Chip tone="brand">Nearest</Chip>}{e.favorite && <Chip tone="amber">Favorite</Chip>}{e.category && <Chip>{e.category}</Chip>}</div>
            <p className="mt-1 text-xs text-muted-foreground">{new Date(e.dateTime).toLocaleString()}</p>
            {e.description && <p className="mt-1 text-sm text-muted-foreground">{e.description}</p>}
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" onClick={()=>toggleFav(e.id)} aria-label="Favorite"><Star className={`size-4 ${e.favorite?"fill-amber-400 text-amber-400":""}`}/></Button>
            <Button variant="ghost" size="icon" onClick={()=>startEdit(e)} aria-label="Edit"><Pencil className="size-4"/></Button>
            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={()=>remove(e.id)} aria-label="Delete"><Trash2 className="size-4"/></Button>
          </div>
        </div>
        <Countdown target={e.dateTime} />
      </Panel>
    )
  }

  return (
    <Shell title="Event Countdown" description="Count down to important dates like exams, interviews, deadlines, and personal events." action={<Button onClick={()=>{reset();setShowForm(true)}}><Plus className="size-4"/>Add event</Button>}>
      {showForm && (
        <Panel className="space-y-4">
          <h2 className="text-sm font-semibold">{editing?"Edit event":"New event"}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Event name"><TextInput value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} placeholder="e.g. Job interview" /></Field>
            <Field label="Date & time"><TextInput type="datetime-local" value={form.dateTime} onChange={(e)=>setForm({...form,dateTime:e.target.value})} /></Field>
            <Field label="Category"><TextInput value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} placeholder="e.g. Career" /></Field>
            <Field label="Image (optional)"><input type="file" accept="image/*" onChange={(e)=>onImage(e.target.files?.[0] ?? null)} className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border file:border-border file:bg-background file:px-3 file:py-2 file:text-sm file:text-foreground" /></Field>
          </div>
          <TextAreaField label="Description" value={form.description} onChange={(v)=>setForm({...form,description:v})} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.favorite} onChange={(e)=>setForm({...form,favorite:e.target.checked})} className="size-4 accent-[var(--primary)]" />Mark as important</label>
          <div className="flex gap-2"><Button onClick={save} disabled={!form.title.trim() || !form.dateTime}>{editing?"Save changes":"Add event"}</Button><Button variant="ghost" onClick={reset}>Cancel</Button></div>
        </Panel>
      )}

      {data.events.length===0 ? <Empty title="No countdown events" description="Add an event to see a live countdown." /> : (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Upcoming events</h2>
            {upcoming.length===0 ? <p className="text-sm text-muted-foreground">No upcoming events.</p> : <div className="grid gap-4 lg:grid-cols-2">{upcoming.map(card)}</div>}
          </div>
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Past events</h2>
            {past.length===0 ? <p className="text-sm text-muted-foreground">No past events.</p> : <div className="grid gap-4 lg:grid-cols-2">{past.map(card)}</div>}
          </div>
        </div>
      )}
    </Shell>
  )
}

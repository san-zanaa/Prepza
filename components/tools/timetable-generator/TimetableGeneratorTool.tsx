"use client"

import { useEffect, useMemo, useState } from "react"
import { CalendarDays, Clock3, Copy, Pencil, Plus, Trash2, X, Power, PowerOff, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import {
  COLORS, DAY_KEYS, DAY_SHORT, computeStats, durationMinutes, findConflicts, formatDuration,
  isValidRange, loadEntries, makeId, saveEntries, sortEntries, todayDayIndex,
  type DayIndex, type TimetableEntry, type TimetableInput,
} from "@/lib/timetable-generator"

type View = "weekly" | "daily"

const emptyForm = (day: DayIndex): TimetableInput & { recurringDays: DayIndex[]; recurring: boolean } => ({
  name: "", subject: "", day, startTime: "09:00", endTime: "10:00",
  location: "", teacher: "", color: COLORS[0], notes: "", recurring: false, recurringDays: [day],
})

export function TimetableGeneratorTool() {
  const { t, language } = useTranslations()
  const n = (v: number) => localizeNumber(v, language)
  const [entries, setEntries] = useState<TimetableEntry[]>([])
  const [loaded, setLoaded] = useState(false)
  const [view, setView] = useState<View>("weekly")
  const [dailyDay, setDailyDay] = useState<DayIndex>(todayDayIndex())
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm(todayDayIndex()))
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [duplicateId, setDuplicateId] = useState<string | null>(null)
  const [duplicateDay, setDuplicateDay] = useState<DayIndex>(0)
  const [conflicts, setConflicts] = useState<TimetableEntry[]>([])
  const [pendingSave, setPendingSave] = useState<TimetableEntry[] | null>(null)

  useEffect(() => {
    const stored = loadEntries()
    const timer = window.setTimeout(() => { setEntries(stored); setLoaded(true) }, 0)
    return () => window.clearTimeout(timer)
  }, [])
  useEffect(() => { if (loaded) saveEntries(entries) }, [entries, loaded])

  const stats = useMemo(() => computeStats(entries, new Date()), [entries])
  const next = stats.next

  const dayLabel = (d: DayIndex) => t(`timetableGenerator.${DAY_KEYS[d]}`)
  const dayShort = (d: DayIndex) => t(`timetableGenerator.${DAY_SHORT[d]}`)

  function openCreate(day?: DayIndex) {
    const d = day ?? todayDayIndex()
    setForm(emptyForm(d)); setEditingId(null); setError(""); setNotice(""); setShowForm(true)
  }
  function openEdit(e: TimetableEntry) {
    setForm({ name: e.name, subject: e.subject, day: e.day, startTime: e.startTime, endTime: e.endTime, location: e.location, teacher: e.teacher, color: e.color, notes: e.notes, recurring: false, recurringDays: [e.day] })
    setEditingId(e.id); setError(""); setNotice(""); setShowForm(true)
  }
  function resetForm() { setForm(emptyForm(todayDayIndex())); setEditingId(null); setError("") }

  function buildEntries(): TimetableEntry[] | null {
    setError(""); setNotice("")
    const name = form.name.trim()
    if (!name || !form.startTime || !form.endTime) { setError(t("timetableGenerator.required")); return null }
    if (!isValidRange(form.startTime, form.endTime)) { setError(t("timetableGenerator.invalidTime")); return null }
    const nowIso = new Date().toISOString()
    const base = { name, subject: form.subject.trim(), startTime: form.startTime, endTime: form.endTime, location: form.location.trim(), teacher: form.teacher.trim(), color: form.color, notes: form.notes.trim(), enabled: true }
    if (editingId) {
      const existing = entries.find((x) => x.id === editingId)
      return [{ ...(existing ?? { id: editingId, createdAt: nowIso }), ...base, day: form.day, updatedAt: nowIso, id: editingId, enabled: existing?.enabled ?? true } as TimetableEntry]
    }
    const days: DayIndex[] = form.recurring ? (form.recurringDays.length ? form.recurringDays : [form.day]) : [form.day]
    return days.map((day) => ({ id: makeId(), ...base, day, createdAt: nowIso, updatedAt: nowIso }))
  }

  function commitSave(items: TimetableEntry[]) {
    setEntries((prev) => {
      const next = [...prev]
      for (const item of items) {
        const idx = next.findIndex((x) => x.id === item.id)
        if (idx >= 0) next[idx] = item; else next.push(item)
      }
      return next
    })
    setNotice(editingId ? t("timetableGenerator.updated") : t("timetableGenerator.saved"))
    setShowForm(false); resetForm(); setConflicts([]); setPendingSave(null)
  }

  function submit() {
    const items = buildEntries()
    if (!items) return
    const ignoreId = editingId ?? undefined
    const allConflicts: TimetableEntry[] = []
    for (const item of items) {
      for (const c of findConflicts(item, entries, ignoreId)) {
        if (!allConflicts.some((x) => x.id === c.id)) allConflicts.push(c)
      }
    }
    if (allConflicts.length > 0) { setConflicts(allConflicts); setPendingSave(items); return }
    commitSave(items)
  }

  function doDuplicate() {
    if (!duplicateId) return
    const src = entries.find((e) => e.id === duplicateId)
    if (!src) return
    const nowIso = new Date().toISOString()
    const item: TimetableEntry = { ...src, id: makeId(), day: duplicateDay, createdAt: nowIso, updatedAt: nowIso }
    const conf = findConflicts(item, entries)
    if (conf.length > 0) { setConflicts(conf); setPendingSave([item]); setDuplicateId(null); return }
    setEntries((prev) => [...prev, item]); setDuplicateId(null); setNotice(t("timetableGenerator.duplicated"))
  }

  function confirmDelete() {
    if (!deleteId) return
    setEntries((prev) => prev.filter((e) => e.id !== deleteId))
    setDeleteId(null); setNotice(t("timetableGenerator.deleted"))
  }

  function toggleEnabled(id: string) {
    setEntries((prev) => prev.map((e) => e.id === id ? { ...e, enabled: !e.enabled, updatedAt: new Date().toISOString() } : e))
  }

  const control = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  const labelCls = "block space-y-1 text-sm"
  const today = todayDayIndex()
  const hr = t("studyPlanner.hours") || "hr"
  const min = t("studyPlanner.minutes") || "min"
  const fmtDur = (m: number) => formatDuration(m, hr, min)

  const weekEntries = useMemo(() => sortEntries(entries), [entries])

  // time range for grid
  const gridStart = 7 * 60
  const gridEnd = 20 * 60
  const slotHeight = 56 // px per hour

  function blockStyle(e: TimetableEntry) {
    const s = Math.max(gridStart, toMinutesSafe(e.startTime))
    const en = Math.min(gridEnd, toMinutesSafe(e.endTime))
    const top = ((s - gridStart) / 60) * slotHeight
    const height = Math.max(24, ((en - s) / 60) * slotHeight)
    return { top, height }
  }
  function toMinutesSafe(ti: string) { const [h,m]=ti.split(":").map(Number); return (Number.isNaN(h)?9:h)*60+(Number.isNaN(m)?0:m) }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">{t("timetableGenerator.name")}</h1>
          <p className="text-sm text-muted-foreground">{t("timetableGenerator.description")}</p>
        </div>
        <Button type="button" onClick={() => openCreate()} className="w-full sm:w-auto"><Plus className="size-4" aria-hidden />{t("timetableGenerator.add")}</Button>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: t("timetableGenerator.totalEntries"), value: n(stats.totalWeekly), icon: CalendarDays },
          { label: t("timetableGenerator.totalHours"), value: fmtDur(stats.totalMinutes), icon: Clock3 },
          { label: t("timetableGenerator.todayEntries"), value: n(stats.todayEntries), icon: CalendarDays },
          { label: t("timetableGenerator.nextUp"), value: next ? `${next.name} (${dayShort(next.day)} ${next.startTime})` : t("timetableGenerator.none"), icon: Clock3 },
        ].map((card) => { const Icon = card.icon; return (
          <div key={card.label} className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 text-muted-foreground"><Icon className="size-4" aria-hidden /><p className="text-xs font-medium">{card.label}</p></div>
            <p className="mt-2 text-xl font-semibold text-foreground">{card.value}</p>
          </div>
        )})}
      </section>

      {notice && <p role="status" className="rounded-lg border border-positive/20 bg-positive/10 px-3 py-2 text-sm text-positive">{notice}</p>}

      {showForm && (
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{editingId ? t("timetableGenerator.editTitle") : t("timetableGenerator.addTitle")}</h2>
            <button type="button" className="rounded-md p-1 text-muted-foreground hover:text-foreground" aria-label={t("timetableGenerator.cancel")} onClick={() => { setShowForm(false); resetForm() }}><X className="size-5" aria-hidden /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelCls}><span className="font-medium">{t("timetableGenerator.nameLabel")} *</span><input className={control} value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} placeholder={t("timetableGenerator.namePlaceholder")} maxLength={80} /></label>
            <label className={labelCls}><span className="font-medium">{t("timetableGenerator.subject")}</span><input className={control} value={form.subject} onChange={(e)=>setForm({...form,subject:e.target.value})} placeholder={t("timetableGenerator.subjectPlaceholder")} maxLength={60} /></label>
            <label className={labelCls}><span className="font-medium">{t("timetableGenerator.day")} *</span><select className={control} value={form.day} onChange={(e)=>{ const d=Number(e.target.value) as DayIndex; setForm({...form,day:d, recurringDays: form.recurring ? form.recurringDays : [d]}) }}>{DAY_KEYS.map((k,i)=><option key={k} value={i}>{dayLabel(i as DayIndex)}</option>)}</select></label>
            <label className={labelCls}><span className="font-medium">{t("timetableGenerator.startTime")} *</span><input type="time" className={control} value={form.startTime} onChange={(e)=>setForm({...form,startTime:e.target.value})} /></label>
            <label className={labelCls}><span className="font-medium">{t("timetableGenerator.endTime")} *</span><input type="time" className={control} value={form.endTime} onChange={(e)=>setForm({...form,endTime:e.target.value})} /><span className="text-xs text-muted-foreground">{fmtDur(durationMinutes(form.startTime, form.endTime))}</span></label>
            <label className={labelCls}><span className="font-medium">{t("timetableGenerator.location")}</span><input className={control} value={form.location} onChange={(e)=>setForm({...form,location:e.target.value})} placeholder={t("timetableGenerator.locationPlaceholder")} maxLength={60} /></label>
            <label className={labelCls}><span className="font-medium">{t("timetableGenerator.teacher")}</span><input className={control} value={form.teacher} onChange={(e)=>setForm({...form,teacher:e.target.value})} placeholder={t("timetableGenerator.teacherPlaceholder")} maxLength={60} /></label>
            <div className={labelCls}><span className="font-medium">{t("timetableGenerator.color")}</span><div className="flex flex-wrap gap-2 pt-1">{COLORS.map((c)=>(<button key={c} type="button" aria-label={c} onClick={()=>setForm({...form,color:c})} className={`size-7 rounded-full border-2 ${form.color===c?"border-primary ring-2 ring-primary/30":"border-border"}`} style={{backgroundColor:c}} />))}</div></div>
            <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}><span className="font-medium">{t("timetableGenerator.notes")}</span><textarea className={`${control} min-h-16 resize-y`} value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})} placeholder={t("timetableGenerator.notesPlaceholder")} maxLength={200} /></label>
          </div>

          {!editingId && (
            <div className="mt-4 space-y-2 rounded-lg border border-border bg-background p-3">
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="accent-primary" checked={form.recurring} onChange={(e)=>setForm({...form,recurring:e.target.checked, recurringDays: e.target.checked ? [form.day] : [form.day]})} />{t("timetableGenerator.recurring")}</label>
              <p className="text-xs text-muted-foreground">{t("timetableGenerator.recurringHint")}</p>
              {form.recurring && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {DAY_KEYS.map((k,i)=>{
                    const d=i as DayIndex; const on=form.recurringDays.includes(d)
                    return <button key={k} type="button" onClick={()=>setForm({...form, recurringDays: on ? form.recurringDays.filter(x=>x!==d) : [...form.recurringDays,d].sort((a,b)=>a-b)})} className={`rounded-md border px-2.5 py-1 text-xs font-medium ${on?"border-primary bg-accent text-accent-foreground":"border-border text-muted-foreground"}`}>{dayShort(d)}</button>
                  })}
                </div>
              )}
            </div>
          )}

          {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" onClick={submit}>{editingId ? t("timetableGenerator.save") : t("timetableGenerator.add")}</Button>
            <Button type="button" variant="outline" onClick={()=>{ setShowForm(false); resetForm() }}>{t("timetableGenerator.cancel")}</Button>
          </div>
        </section>
      )}
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {(["weekly","daily"] as View[]).map((v)=>(
            <button key={v} type="button" onClick={()=>setView(v)} className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${view===v?"border-primary bg-accent text-accent-foreground":"border-border bg-background text-muted-foreground"}`}>{t(`timetableGenerator.${v}`)}</button>
          ))}
          {view==="daily" && (
            <select className="ml-auto rounded-md border border-input bg-background px-3 py-1.5 text-sm" value={dailyDay} onChange={(e)=>setDailyDay(Number(e.target.value) as DayIndex)}>
              {DAY_KEYS.map((k,i)=><option key={k} value={i}>{dayLabel(i as DayIndex)}</option>)}
            </select>
          )}
        </div>

        {view === "weekly" ? (
          <div className="overflow-x-auto">
            <div className="min-w-[860px]">
              <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] gap-px rounded-lg border border-border bg-border">
                <div className="bg-surface p-2 text-xs font-medium text-muted-foreground"> </div>
                {DAY_KEYS.map((k,i)=>{ const d=i as DayIndex; const isToday=d===today; return (
                  <div key={k} className={`p-2 text-center text-xs font-semibold ${isToday?"bg-primary/10 text-primary":"bg-surface text-foreground"}`}>{dayShort(d)}</div>
                )})}
                <div className="relative bg-surface" style={{height:(gridEnd-gridStart)/60*slotHeight}}>
                  {Array.from({length:(gridEnd-gridStart)/60+1},(_,i)=>gridStart+i*60).map((m)=> (
                    <div key={m} className="absolute left-0 right-0 border-t border-border/60 pr-1 text-right text-[10px] text-muted-foreground" style={{top:((m-gridStart)/60)*slotHeight}}>
                      <span className="bg-surface px-0.5">{`${String(Math.floor(m/60)).padStart(2,"0")}:00`}</span>
                    </div>
                  ))}
                </div>
                {DAY_KEYS.map((k,i)=>{ const d=i as DayIndex; const dayItems=weekEntries.filter(e=>e.day===d); const isToday=d===today; return (
                  <div key={k} className={`relative ${isToday?"bg-primary/[0.03]":"bg-surface"}`} style={{height:(gridEnd-gridStart)/60*slotHeight}}>
                    {Array.from({length:(gridEnd-gridStart)/60+1},(_,j)=>(<div key={j} className="absolute left-0 right-0 border-t border-border/40" style={{top:j*slotHeight}} />))}
                    {dayItems.map((e)=>{ const st=blockStyle(e); return (
                      <button key={e.id} type="button" onClick={()=>openEdit(e)} className={`absolute left-1 right-1 overflow-hidden rounded-md border px-1.5 py-1 text-left text-[10px] leading-tight shadow-sm ${!e.enabled?"opacity-45":""}`} style={{top:st.top,height:st.height,backgroundColor:`${e.color}20`,borderColor:`${e.color}66`,color:"var(--color-foreground)"}} title={`${e.name} ${e.startTime}-${e.endTime}`}>
                        <p className="truncate font-semibold">{e.name}</p>
                        <p className="truncate text-muted-foreground">{e.startTime}-{e.endTime}</p>
                      </button>
                    )})}
                  </div>
                )})}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {weekEntries.filter((e)=>e.day===dailyDay).length===0 ? (
              <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">{t("timetableGenerator.noDayEntries")}</div>
            ) : weekEntries.filter((e)=>e.day===dailyDay).map((e)=> (
              <EntryCard key={e.id} entry={e} dayLabel={dayLabel(e.day)} fmtDur={fmtDur} t={t} onEdit={()=>openEdit(e)} onDelete={()=>setDeleteId(e.id)} onDuplicate={()=>{setDuplicateId(e.id); setDuplicateDay(e.day===6?0:((e.day+1) as DayIndex))}} onToggle={()=>toggleEnabled(e.id)} />
            ))}
          </div>
        )}
      </section>

      {/* All entries list */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("timetableGenerator.totalEntries")}</h2>
        {entries.length===0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
            <CalendarDays className="mx-auto mb-3 size-8 text-muted-foreground" aria-hidden />
            <p className="text-sm font-medium">{t("timetableGenerator.noEntries")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("timetableGenerator.noEntriesHint")}</p>
          </div>
        ) : weekEntries.map((e)=> (
          <EntryCard key={e.id} entry={e} dayLabel={dayLabel(e.day)} fmtDur={fmtDur} t={t} onEdit={()=>openEdit(e)} onDelete={()=>setDeleteId(e.id)} onDuplicate={()=>{setDuplicateId(e.id); setDuplicateDay(e.day===6?0:((e.day+1) as DayIndex))}} onToggle={()=>toggleEnabled(e.id)} />
        ))}
      </section>

      {/* Delete confirm */}
      {deleteId && (
        <Dialog title={t("timetableGenerator.confirmDelete")} desc={t("timetableGenerator.confirmDeleteDesc")} onClose={()=>setDeleteId(null)}>
          <Button type="button" variant="outline" onClick={()=>setDeleteId(null)}>{t("timetableGenerator.cancel")}</Button>
          <Button type="button" onClick={confirmDelete}>{t("timetableGenerator.delete")}</Button>
        </Dialog>
      )}

      {/* Duplicate dialog */}
      {duplicateId && (
        <Dialog title={t("timetableGenerator.duplicate")} desc={t("timetableGenerator.duplicateTo")} onClose={()=>setDuplicateId(null)}>
          <div className="w-full space-y-3">
            <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={duplicateDay} onChange={(e)=>setDuplicateDay(Number(e.target.value) as DayIndex)}>
              {DAY_KEYS.map((k,i)=><option key={k} value={i}>{dayLabel(i as DayIndex)}</option>)}
            </select>
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={()=>setDuplicateId(null)}>{t("timetableGenerator.cancel")}</Button>
              <Button type="button" onClick={doDuplicate}><Copy className="size-4" aria-hidden />{t("timetableGenerator.duplicate")}</Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Conflict dialog */}
      {conflicts.length > 0 && pendingSave && (
        <Dialog title={t("timetableGenerator.conflictTitle")} desc={t("timetableGenerator.conflictDesc")} onClose={()=>{setConflicts([]); setPendingSave(null)}}>
          <div className="w-full space-y-3">
            <ul className="space-y-1 text-sm text-muted-foreground">
              {conflicts.map((c)=>(<li key={c.id} className="flex items-center gap-2"><AlertTriangle className="size-4 text-warning" aria-hidden /><span>{c.name} — {dayLabel(c.day)} {c.startTime}-{c.endTime}</span></li>))}
            </ul>
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={()=>{setConflicts([]); setPendingSave(null)}}>{t("timetableGenerator.conflictCancel")}</Button>
              <Button type="button" onClick={()=>commitSave(pendingSave)}>{t("timetableGenerator.proceed")}</Button>
            </div>
          </div>
        </Dialog>
      )}
    </main>
  )
}

function Dialog({ title, desc, onClose, children }: { title: string; desc: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div><h2 className="text-lg font-semibold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{desc}</p></div>
          <button type="button" className="rounded-md p-1 text-muted-foreground hover:text-foreground" aria-label="Close" onClick={onClose}><X className="size-4" aria-hidden /></button>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">{children}</div>
      </div>
    </div>
  )
}

function EntryCard({ entry: e, dayLabel, fmtDur, t, onEdit, onDelete, onDuplicate, onToggle }: {
  entry: TimetableEntry; dayLabel: string; fmtDur: (m:number)=>string; t: ReturnType<typeof useTranslations>["t"];
  onEdit:()=>void; onDelete:()=>void; onDuplicate:()=>void; onToggle:()=>void;
}) {
  const mins = durationMinutes(e.startTime, e.endTime)
  return (
    <article className={`rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] ${!e.enabled?"opacity-60":""}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block size-2.5 rounded-full" style={{backgroundColor:e.color}} aria-hidden />
            <h3 className="text-base font-semibold">{e.name}</h3>
            {!e.enabled && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{t("timetableGenerator.disabled")}</span>}
          </div>
          <p className="text-sm text-muted-foreground">{[e.subject, e.teacher].filter(Boolean).join(" · ") || dayLabel}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>{dayLabel}</span>
            <span>{e.startTime} - {e.endTime} ({fmtDur(mins)})</span>
            {e.location && <span>{e.location}</span>}
          </div>
          {e.notes && <p className="text-sm text-muted-foreground">{e.notes}</p>}
        </div>
        <div className="flex flex-wrap gap-2 sm:shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={onToggle}>{e.enabled ? <PowerOff className="size-4" aria-hidden /> : <Power className="size-4" aria-hidden />}{e.enabled ? t("timetableGenerator.disable") : t("timetableGenerator.enable")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={onDuplicate}><Copy className="size-4" aria-hidden />{t("timetableGenerator.duplicate")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={onEdit}><Pencil className="size-4" aria-hidden />{t("timetableGenerator.edit")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={onDelete}><Trash2 className="size-4" aria-hidden />{t("timetableGenerator.delete")}</Button>
        </div>
      </div>
    </article>
  )
}

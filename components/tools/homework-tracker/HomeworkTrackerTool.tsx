"use client"

import { useEffect, useMemo, useState } from "react"
import { BookOpen, CalendarDays, CheckCircle2, Clock3, Pencil, Plus, Search, Trash2, X, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import {
  computeStats, daysRemaining, isDueToday, isOverdue, loadTasks, makeId, saveTasks, sortTasks, todayStr,
  type HomeworkInput, type HomeworkPriority, type HomeworkStatus, type HomeworkTask,
} from "@/lib/homework-tracker"

type View = "all" | "today" | "upcoming" | "overdue" | "completed"
type SortKey = "nearest" | "furthest" | "priority" | "recent"

const emptyForm = (): HomeworkInput => ({
  title: "", subject: "", description: "", assignedDate: todayStr(), dueDate: todayStr(),
  dueTime: "", priority: "medium", status: "not_started", notes: "",
})

export function HomeworkTrackerTool() {
  const { t, language } = useTranslations()
  const n = (v: number) => localizeNumber(v, language)
  const [tasks, setTasks] = useState<HomeworkTask[]>([])
  const [loaded, setLoaded] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<HomeworkInput>(emptyForm())
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [view, setView] = useState<View>("all")
  const [search, setSearch] = useState("")
  const [filterSubject, setFilterSubject] = useState("")
  const [filterPriority, setFilterPriority] = useState<"" | HomeworkPriority>("")
  const [filterStatus, setFilterStatus] = useState<"" | HomeworkStatus>("")
  const [filterDueDate, setFilterDueDate] = useState("")
  const [sort, setSort] = useState<SortKey>("nearest")

  useEffect(() => { const stored = loadTasks(); const timer = window.setTimeout(() => { setTasks(stored); setLoaded(true) }, 0); return () => window.clearTimeout(timer) }, [])
  useEffect(() => { if (loaded) saveTasks(tasks) }, [tasks, loaded])

  const stats = useMemo(() => computeStats(tasks, new Date()), [tasks])
  const subjects = useMemo(() => [...new Set(tasks.map(x=>x.subject.trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b)), [tasks])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const items = tasks.filter((task) => {
      const overdue = isOverdue(task, new Date())
      const dueToday = isDueToday(task, new Date())
      if (view === "today" && !dueToday) return false
      if (view === "upcoming" && (task.status === "completed" || overdue || dueToday || task.dueDate < todayStr())) return false
      if (view === "overdue" && !overdue) return false
      if (view === "completed" && task.status !== "completed") return false
      if (filterSubject && task.subject !== filterSubject) return false
      if (filterPriority && task.priority !== filterPriority) return false
      if (filterStatus && task.status !== filterStatus) return false
      if (filterDueDate && task.dueDate !== filterDueDate) return false
      if (q) {
        const hay = `${task.title} ${task.subject}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    return sortTasks(items, sort)
  }, [tasks, view, search, filterSubject, filterPriority, filterStatus, filterDueDate, sort])

  function openCreate() { setForm(emptyForm()); setEditingId(null); setError(""); setNotice(""); setShowForm(true) }
  function openEdit(task: HomeworkTask) {
    setForm({ title: task.title, subject: task.subject, description: task.description, assignedDate: task.assignedDate, dueDate: task.dueDate, dueTime: task.dueTime, priority: task.priority, status: task.status, notes: task.notes })
    setEditingId(task.id); setError(""); setNotice(""); setShowForm(true)
  }
  function resetForm() { setForm(emptyForm()); setEditingId(null); setError("") }

  function submit() {
    setError(""); setNotice("")
    const title = form.title.trim(); const subject = form.subject.trim()
    if (!title || !subject || !form.dueDate) { setError(t("homeworkTracker.required")); return }
    if (form.assignedDate && form.dueDate < form.assignedDate) { setError(t("homeworkTracker.invalidDate")); return }
    const nowIso = new Date().toISOString()
    if (editingId) {
      setTasks((prev) => prev.map((x) => x.id === editingId ? { ...x, ...form, title, subject, updatedAt: nowIso } : x))
      setNotice(t("homeworkTracker.updated"))
    } else {
      setTasks((prev) => [...prev, { id: makeId(), ...form, title, subject, createdAt: nowIso, updatedAt: nowIso }])
      setNotice(t("homeworkTracker.saved"))
    }
    setShowForm(false); resetForm()
  }

  function setStatus(id: string, status: HomeworkStatus) {
    setTasks((prev) => prev.map((x) => x.id === id ? { ...x, status, updatedAt: new Date().toISOString() } : x))
  }
  function markCompleted(id: string) { setStatus(id, "completed") }
  function confirmDelete() {
    if (!deleteId) return
    setTasks((prev) => prev.filter((x) => x.id !== deleteId)); setDeleteId(null); setNotice(t("homeworkTracker.deleted"))
  }

  const control = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  const labelCls = "block space-y-1 text-sm"
  const statusLabel = (s: HomeworkStatus) => s === "not_started" ? t("homeworkTracker.notStarted") : s === "in_progress" ? t("homeworkTracker.inProgress") : t("homeworkTracker.completed")
  const priorityLabel = (p: HomeworkPriority) => t(`homeworkTracker.${p}`)

  const priorityBadge = (p: HomeworkPriority) => {
    const styles = { low: "bg-muted text-muted-foreground", medium: "bg-accent text-accent-foreground", high: "bg-destructive/10 text-destructive" } as const
    return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${styles[p]}`}>{priorityLabel(p)}</span>
  }
  const statusBadge = (s: HomeworkStatus) => {
    const styles = { not_started: "bg-muted text-muted-foreground", in_progress: "bg-primary/10 text-primary", completed: "bg-positive/10 text-positive" } as const
    return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${styles[s]}`}>{statusLabel(s)}</span>
  }

  const views: { id: View; label: string }[] = [
    { id: "all", label: t("homeworkTracker.all") },
    { id: "today", label: t("homeworkTracker.today") },
    { id: "upcoming", label: t("homeworkTracker.upcoming") },
    { id: "overdue", label: t("homeworkTracker.overdue") },
    { id: "completed", label: t("homeworkTracker.completed") },
  ]

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">{t("homeworkTracker.name")}</h1>
          <p className="text-sm text-muted-foreground">{t("homeworkTracker.description")}</p>
        </div>
        <Button type="button" onClick={openCreate} className="w-full sm:w-auto"><Plus className="size-4" aria-hidden />{t("homeworkTracker.add")}</Button>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        {[
          { label: t("homeworkTracker.total"), value: n(stats.total), icon: BookOpen },
          { label: t("homeworkTracker.notStarted"), value: n(stats.notStarted), icon: Clock3 },
          { label: t("homeworkTracker.inProgress"), value: n(stats.inProgress), icon: Clock3 },
          { label: t("homeworkTracker.completed"), value: n(stats.completed), icon: CheckCircle2 },
          { label: t("homeworkTracker.overdue"), value: n(stats.overdue), icon: AlertTriangle },
          { label: t("homeworkTracker.dueToday"), value: n(stats.dueToday), icon: CalendarDays },
        ].map((card) => { const Icon = card.icon; return (
          <div key={card.label} className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 text-muted-foreground"><Icon className="size-4" aria-hidden /><p className="text-xs font-medium">{card.label}</p></div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">{card.value}</p>
          </div>
        )})}
      </section>

      {notice && <p role="status" className="rounded-lg border border-positive/20 bg-positive/10 px-3 py-2 text-sm text-positive">{notice}</p>}

      {showForm && (
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{editingId ? t("homeworkTracker.editTitle") : t("homeworkTracker.addTitle")}</h2>
            <button type="button" className="rounded-md p-1 text-muted-foreground hover:text-foreground" aria-label={t("homeworkTracker.cancel")} onClick={() => { setShowForm(false); resetForm() }}><X className="size-5" aria-hidden /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelCls}><span className="font-medium">{t("homeworkTracker.title")} *</span><input className={control} value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} placeholder={t("homeworkTracker.titlePlaceholder")} maxLength={100} /></label>
            <label className={labelCls}><span className="font-medium">{t("homeworkTracker.subject")} *</span><input className={control} value={form.subject} onChange={(e)=>setForm({...form,subject:e.target.value})} placeholder={t("homeworkTracker.subjectPlaceholder")} maxLength={60} /></label>
            <label className={labelCls}><span className="font-medium">{t("homeworkTracker.priority")}</span><select className={control} value={form.priority} onChange={(e)=>setForm({...form,priority:e.target.value as HomeworkPriority})}><option value="low">{t("homeworkTracker.low")}</option><option value="medium">{t("homeworkTracker.medium")}</option><option value="high">{t("homeworkTracker.high")}</option></select></label>
            <label className={labelCls}><span className="font-medium">{t("homeworkTracker.assignedDate")}</span><input type="date" className={control} value={form.assignedDate} onChange={(e)=>setForm({...form,assignedDate:e.target.value})} /></label>
            <label className={labelCls}><span className="font-medium">{t("homeworkTracker.dueDate")} *</span><input type="date" className={control} value={form.dueDate} onChange={(e)=>setForm({...form,dueDate:e.target.value})} /></label>
            <label className={labelCls}><span className="font-medium">{t("homeworkTracker.dueTime")}</span><input type="time" className={control} value={form.dueTime} onChange={(e)=>setForm({...form,dueTime:e.target.value})} /></label>
            <label className={labelCls}><span className="font-medium">{t("homeworkTracker.status")}</span><select className={control} value={form.status} onChange={(e)=>setForm({...form,status:e.target.value as HomeworkStatus})}><option value="not_started">{t("homeworkTracker.notStarted")}</option><option value="in_progress">{t("homeworkTracker.inProgress")}</option><option value="completed">{t("homeworkTracker.completed")}</option></select></label>
            <label className={`${labelCls} sm:col-span-2 lg:col-span-2`}><span className="font-medium">{t("homeworkTracker.descriptionLabel")}</span><textarea className={`${control} min-h-20 resize-y`} value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} placeholder={t("homeworkTracker.descriptionPlaceholder")} maxLength={300} /></label>
            <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}><span className="font-medium">{t("homeworkTracker.notes")}</span><textarea className={`${control} min-h-16 resize-y`} value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})} placeholder={t("homeworkTracker.notesPlaceholder")} maxLength={200} /></label>
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" onClick={submit}>{editingId ? t("homeworkTracker.save") : t("homeworkTracker.add")}</Button>
            <Button type="button" variant="outline" onClick={()=>{ setShowForm(false); resetForm() }}>{t("homeworkTracker.cancel")}</Button>
          </div>
        </section>
      )}
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {views.map((v)=> (
            <button key={v.id} type="button" onClick={()=>setView(v.id)} className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${view===v.id?"border-primary bg-accent text-accent-foreground":"border-border bg-background text-muted-foreground"}`}>{v.label}</button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <label className="block space-y-1 text-sm xl:col-span-2"><span className="font-medium">{t("homeworkTracker.search")}</span><div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input className={`${control} pl-9`} value={search} onChange={(e)=>setSearch(e.target.value)} placeholder={t("homeworkTracker.search")} /></div></label>
          <label className="block space-y-1 text-sm"><span className="font-medium">{t("homeworkTracker.subject")}</span><select className={control} value={filterSubject} onChange={(e)=>setFilterSubject(e.target.value)}><option value="">{t("homeworkTracker.filterSubject")}</option>{subjects.map((s)=><option key={s} value={s}>{s}</option>)}</select></label>
          <label className="block space-y-1 text-sm"><span className="font-medium">{t("homeworkTracker.priority")}</span><select className={control} value={filterPriority} onChange={(e)=>setFilterPriority(e.target.value as ""|HomeworkPriority)}><option value="">{t("homeworkTracker.filterPriority")}</option><option value="low">{t("homeworkTracker.low")}</option><option value="medium">{t("homeworkTracker.medium")}</option><option value="high">{t("homeworkTracker.high")}</option></select></label>
          <label className="block space-y-1 text-sm"><span className="font-medium">{t("homeworkTracker.status")}</span><select className={control} value={filterStatus} onChange={(e)=>setFilterStatus(e.target.value as ""|HomeworkStatus)}><option value="">{t("homeworkTracker.filterStatus")}</option><option value="not_started">{t("homeworkTracker.notStarted")}</option><option value="in_progress">{t("homeworkTracker.inProgress")}</option><option value="completed">{t("homeworkTracker.completed")}</option></select></label>
          <label className="block space-y-1 text-sm"><span className="font-medium">{t("homeworkTracker.sort")}</span><select className={control} value={sort} onChange={(e)=>setSort(e.target.value as SortKey)}><option value="nearest">{t("homeworkTracker.sortNearest")}</option><option value="furthest">{t("homeworkTracker.sortFurthest")}</option><option value="priority">{t("homeworkTracker.sortPriority")}</option><option value="recent">{t("homeworkTracker.sortRecent")}</option></select></label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <label className="block space-y-1 text-sm"><span className="font-medium">{t("homeworkTracker.filterDueDate")}</span><input type="date" className={control} value={filterDueDate} onChange={(e)=>setFilterDueDate(e.target.value)} /></label>
          {(search||filterSubject||filterPriority||filterStatus||filterDueDate) && <div className="flex items-end"><Button type="button" variant="outline" size="sm" onClick={()=>{setSearch("");setFilterSubject("");setFilterPriority("");setFilterStatus("");setFilterDueDate("")}}>{t("homeworkTracker.clearFilters")}</Button></div>}
        </div>
      </section>

      <section className="space-y-3">
        {filtered.length===0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
            <BookOpen className="mx-auto mb-3 size-8 text-muted-foreground" aria-hidden />
            <p className="text-sm font-medium">{tasks.length===0 ? t("homeworkTracker.noTasks") : t("homeworkTracker.noResults")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{tasks.length===0 ? t("homeworkTracker.noTasksHint") : ""}</p>
          </div>
        ) : filtered.map((task) => {
          const overdue = isOverdue(task, new Date())
          const dueToday = isDueToday(task, new Date())
          const days = daysRemaining(task, new Date())
          return (
            <article key={task.id} className={`rounded-xl border bg-surface p-4 shadow-[var(--shadow-card)] ${overdue?"border-destructive/40":"border-border"}`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-foreground">{task.title}</h3>
                    {statusBadge(task.status)}
                    {priorityBadge(task.priority)}
                    {overdue && <span className="inline-flex rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">{t("homeworkTracker.overdue")}</span>}
                    {!overdue && dueToday && task.status!=="completed" && <span className="inline-flex rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-medium text-warning">{t("homeworkTracker.dueToday")}</span>}
                  </div>
                  <p className="text-sm text-muted-foreground">{task.subject}</p>
                  {task.description && <p className="text-sm text-muted-foreground">{task.description}</p>}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>{t("homeworkTracker.assignedDate")}: {task.assignedDate || "-"}</span>
                    <span>{t("homeworkTracker.dueDate")}: {task.dueDate}{task.dueTime ? ` ${task.dueTime}` : ""}</span>
                    {task.status !== "completed" && !overdue && !dueToday && days >= 0 && <span>{days === 1 ? t("homeworkTracker.dayLeft") : t("homeworkTracker.daysLeft").replace("{count}", n(days))}</span>}
                  </div>
                  {task.notes && <p className="text-sm text-muted-foreground">{task.notes}</p>}
                </div>
                <div className="flex flex-col gap-2 sm:shrink-0 sm:items-end">
                  <label className="block text-xs">
                    <span className="sr-only">{t("homeworkTracker.status")}</span>
                    <select className="rounded-md border border-input bg-background px-2 py-1.5 text-sm" value={task.status} onChange={(e)=>setStatus(task.id, e.target.value as HomeworkStatus)}>
                      <option value="not_started">{t("homeworkTracker.notStarted")}</option>
                      <option value="in_progress">{t("homeworkTracker.inProgress")}</option>
                      <option value="completed">{t("homeworkTracker.completed")}</option>
                    </select>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {task.status !== "completed" && <Button type="button" variant="outline" size="sm" onClick={()=>markCompleted(task.id)}><CheckCircle2 className="size-4" aria-hidden />{t("homeworkTracker.markCompleted")}</Button>}
                    <Button type="button" variant="outline" size="sm" onClick={()=>openEdit(task)}><Pencil className="size-4" aria-hidden />{t("homeworkTracker.edit")}</Button>
                    <Button type="button" variant="outline" size="sm" onClick={()=>setDeleteId(task.id)}><Trash2 className="size-4" aria-hidden />{t("homeworkTracker.delete")}</Button>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </section>

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={t("homeworkTracker.confirmDelete")}>
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-lg">
            <h2 className="text-lg font-semibold">{t("homeworkTracker.confirmDelete")}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t("homeworkTracker.confirmDeleteDesc")}</p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={()=>setDeleteId(null)}>{t("homeworkTracker.cancel")}</Button>
              <Button type="button" onClick={confirmDelete}>{t("homeworkTracker.delete")}</Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

"use client"

import { useEffect, useId, useMemo, useState } from "react"
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import {
  computeStats,
  durationMinutes,
  formatDuration,
  getStatus,
  isThisWeek,
  isToday,
  isValidTimeRange,
  loadSessions,
  makeId,
  saveSessions,
  sortSessions,
  todayStr,
  type StudyPlanInput,
  type StudyPlanSession,
  type StudyPriority,
  type StudyStatus,
} from "@/lib/study-planner"

type View = "today" | "daily" | "weekly" | "upcoming" | "previous" | "all"

const emptyForm = (date: string): StudyPlanInput => ({
  subject: "",
  topic: "",
  date,
  startTime: "09:00",
  endTime: "10:00",
  notes: "",
  priority: "medium",
})

export function StudyPlannerTool() {
  const { t, language } = useTranslations()
  const n = (v: number) => localizeNumber(v, language)
  const formId = useId()
  const now = new Date()

  const [sessions, setSessions] = useState<StudyPlanSession[]>([])
  const [loaded, setLoaded] = useState(false)
  const [view, setView] = useState<View>("today")
  const [search, setSearch] = useState("")
  const [filterSubject, setFilterSubject] = useState("")
  const [filterStatus, setFilterStatus] = useState<"" | StudyStatus>("")
  const [filterPriority, setFilterPriority] = useState<"" | StudyPriority>("")
  const [filterDate, setFilterDate] = useState("")
  const [dailyDate, setDailyDate] = useState(todayStr(now))

  const [form, setForm] = useState<StudyPlanInput>(emptyForm(todayStr(now)))
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => {
    const stored = loadSessions()
    const t = window.setTimeout(() => {
      setSessions(stored)
      setLoaded(true)
    }, 0)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    if (loaded) saveSessions(sessions)
  }, [sessions, loaded])

  const subjects = useMemo(() => {
    const set = new Set<string>()
    for (const s of sessions) { const v = s.subject.trim(); if (v) set.add(v) }
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [sessions])

  const stats = useMemo(() => computeStats(sessions, new Date()), [sessions])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const now2 = new Date()
    let items = sortSessions(sessions)
    items = items.filter((s) => {
      const st = getStatus(s, now2)
      if (view === "today" && !isToday(s.date, now2)) return false
      if (view === "daily" && s.date !== dailyDate) return false
      if (view === "weekly" && !isThisWeek(s.date, now2)) return false
      if (view === "upcoming" && st !== "upcoming") return false
      if (view === "previous" && !(st === "completed" || st === "missed")) return false
      if (filterSubject && s.subject !== filterSubject) return false
      if (filterStatus && st !== filterStatus) return false
      if (filterPriority && s.priority !== filterPriority) return false
      if (filterDate && s.date !== filterDate) return false
      if (q) {
        const hay = `${s.subject} ${s.topic}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    // for upcoming, keep ascending; for previous show most recent first
    if (view === "previous") items = [...items].reverse()
    return items
  }, [sessions, view, dailyDate, search, filterSubject, filterStatus, filterPriority, filterDate])

  function resetForm() {
    setForm(emptyForm(todayStr()))
    setEditingId(null)
    setError("")
  }

  function openCreate() {
    resetForm()
    setShowForm(true)
    setNotice("")
  }

  function openEdit(s: StudyPlanSession) {
    setForm({ subject: s.subject, topic: s.topic, date: s.date, startTime: s.startTime, endTime: s.endTime, notes: s.notes, priority: s.priority })
    setEditingId(s.id)
    setShowForm(true)
    setError("")
    setNotice("")
  }

  function submit() {
    setError("")
    setNotice("")
    const subject = form.subject.trim()
    const topic = form.topic.trim()
    if (!subject || !topic || !form.date || !form.startTime || !form.endTime) {
      setError(t("studyPlanner.required"))
      return
    }
    if (!isValidTimeRange(form.startTime, form.endTime)) {
      setError(t("studyPlanner.invalidTime"))
      return
    }
    const nowIso = new Date().toISOString()
    if (editingId) {
      setSessions((prev) => prev.map((s) => s.id === editingId ? { ...s, ...form, subject, topic, updatedAt: nowIso } : s))
      setNotice(t("studyPlanner.updated"))
    } else {
      const session: StudyPlanSession = {
        id: makeId(),
        subject,
        topic,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        notes: form.notes.trim(),
        priority: form.priority,
        completed: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      }
      setSessions((prev) => [...prev, session])
      setNotice(t("studyPlanner.saved"))
    }
    setShowForm(false)
    resetForm()
  }

  function toggleCompleted(id: string) {
    setSessions((prev) => prev.map((s) => {
      if (s.id !== id) return s
      return { ...s, completed: !s.completed, updatedAt: new Date().toISOString() }
    }))
  }

  function confirmDelete() {
    if (!deleteId) return
    setSessions((prev) => prev.filter((s) => s.id !== deleteId))
    setDeleteId(null)
    setNotice(t("studyPlanner.deleted"))
  }

  const control = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  const labelCls = "block space-y-1 text-sm"

  const statusLabel = (st: StudyStatus) => t(`studyPlanner.${st}`)
  const priorityLabel = (p: StudyPriority) => t(`studyPlanner.${p}`)

  const statusBadge = (st: StudyStatus) => {
    const styles: Record<StudyStatus, string> = {
      upcoming: "bg-primary/10 text-primary",
      completed: "bg-positive/10 text-positive",
      missed: "bg-destructive/10 text-destructive",
    }
    return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${styles[st]}`}>{statusLabel(st)}</span>
  }

  const priorityBadge = (p: StudyPriority) => {
    const styles: Record<StudyPriority, string> = {
      low: "bg-muted text-muted-foreground",
      medium: "bg-accent text-accent-foreground",
      high: "bg-destructive/10 text-destructive",
    }
    return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${styles[p]}`}>{priorityLabel(p)}</span>
  }

  const views: { id: View; label: string }[] = [
    { id: "today", label: t("studyPlanner.today") },
    { id: "daily", label: t("studyPlanner.daily") },
    { id: "weekly", label: t("studyPlanner.weekly") },
    { id: "upcoming", label: t("studyPlanner.upcoming") },
    { id: "previous", label: t("studyPlanner.previous") },
    { id: "all", label: t("studyPlanner.allSessions") },
  ]

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">{t("studyPlanner.name")}</h1>
          <p className="text-sm text-muted-foreground">{t("studyPlanner.description")}</p>
        </div>
        <Button type="button" onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="size-4" aria-hidden />{t("studyPlanner.add")}
        </Button>
      </header>

      {/* Summary */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: t("studyPlanner.totalPlanned"), value: n(stats.total), icon: BookOpen },
          { label: t("studyPlanner.totalCompleted"), value: n(stats.completed), icon: CheckCircle2 },
          { label: t("studyPlanner.totalUpcoming"), value: n(stats.upcoming), icon: CalendarDays },
          { label: t("studyPlanner.totalHours"), value: formatDuration(stats.totalMinutes, t("studyPlanner.hours"), t("studyPlanner.minutes")), icon: Clock3 },
          { label: t("studyPlanner.completionRate"), value: `${n(stats.completionRate)}%`, icon: CheckCircle2 },
        ].map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Icon className="size-4" aria-hidden />
                <p className="text-xs font-medium">{card.label}</p>
              </div>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">{card.value}</p>
            </div>
          )
        })}
      </section>

      {notice && <p role="status" className="rounded-lg border border-positive/20 bg-positive/10 px-3 py-2 text-sm text-positive">{notice}</p>}

      {/* Form */}
      {showForm && (
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{editingId ? t("studyPlanner.editTitle") : t("studyPlanner.addTitle")}</h2>
            <button type="button" className="rounded-md p-1 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring" aria-label={t("studyPlanner.cancel")} onClick={() => { setShowForm(false); resetForm() }}>
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelCls}>
              <span className="font-medium">{t("studyPlanner.subject")} *</span>
              <input className={control} list={`${formId}-subjects`} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder={t("studyPlanner.subjectPlaceholder")} maxLength={60} />
              <datalist id={`${formId}-subjects`}>
                {subjects.map((s) => <option key={s} value={s} />)}
              </datalist>
            </label>
            <label className={labelCls}>
              <span className="font-medium">{t("studyPlanner.topic")} *</span>
              <input className={control} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder={t("studyPlanner.topicPlaceholder")} maxLength={100} />
            </label>
            <label className={labelCls}>
              <span className="font-medium">{t("studyPlanner.date")} *</span>
              <input type="date" className={control} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </label>
            <label className={labelCls}>
              <span className="font-medium">{t("studyPlanner.startTime")} *</span>
              <input type="time" className={control} value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
            </label>
            <label className={labelCls}>
              <span className="font-medium">{t("studyPlanner.endTime")} *</span>
              <input type="time" className={control} value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
              <span className="text-xs text-muted-foreground">{t("studyPlanner.duration")}: {formatDuration(durationMinutes(form.startTime, form.endTime), t("studyPlanner.hours"), t("studyPlanner.minutes"))}</span>
            </label>
            <label className={labelCls}>
              <span className="font-medium">{t("studyPlanner.priority")}</span>
              <select className={control} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as StudyPriority })}>
                <option value="low">{t("studyPlanner.low")}</option>
                <option value="medium">{t("studyPlanner.medium")}</option>
                <option value="high">{t("studyPlanner.high")}</option>
              </select>
            </label>
            <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}>
              <span className="font-medium">{t("studyPlanner.notes")}</span>
              <textarea className={`${control} min-h-20 resize-y`} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder={t("studyPlanner.notesPlaceholder")} maxLength={300} />
            </label>
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" onClick={submit}>{editingId ? t("studyPlanner.save") : t("studyPlanner.add")}</Button>
            <Button type="button" variant="outline" onClick={() => { setShowForm(false); resetForm() }}>{t("studyPlanner.cancel")}</Button>
          </div>
        </section>
      )}
      {/* Filters + views */}
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {views.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setView(v.id)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring ${view === v.id ? "border-primary bg-accent text-accent-foreground" : "border-border bg-background text-muted-foreground hover:text-foreground"}`}
              >
                {v.label}
              </button>
            ))}
          </div>

          {view === "daily" && (
            <label className="block max-w-xs space-y-1 text-sm">
              <span className="font-medium">{t("studyPlanner.date")}</span>
              <input type="date" className={control} value={dailyDate} onChange={(e) => setDailyDate(e.target.value)} />
            </label>
          )}

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">{t("studyPlanner.search")}</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <input className={`${control} pl-9`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("studyPlanner.search")} />
              </div>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">{t("studyPlanner.subject")}</span>
              <select className={control} value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
                <option value="">{t("studyPlanner.filterSubject")}</option>
                {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">{t("studyPlanner.status")}</span>
              <select className={control} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as "" | StudyStatus)}>
                <option value="">{t("studyPlanner.filterStatus")}</option>
                <option value="upcoming">{t("studyPlanner.upcoming")}</option>
                <option value="completed">{t("studyPlanner.completed")}</option>
                <option value="missed">{t("studyPlanner.missed")}</option>
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">{t("studyPlanner.priority")}</span>
              <select className={control} value={filterPriority} onChange={(e) => setFilterPriority(e.target.value as "" | StudyPriority)}>
                <option value="">{t("studyPlanner.filterPriority")}</option>
                <option value="low">{t("studyPlanner.low")}</option>
                <option value="medium">{t("studyPlanner.medium")}</option>
                <option value="high">{t("studyPlanner.high")}</option>
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">{t("studyPlanner.filterDate")}</span>
              <input type="date" className={control} value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
            </label>
          </div>
          {(search || filterSubject || filterStatus || filterPriority || filterDate) && (
            <div>
              <Button type="button" variant="outline" size="sm" onClick={() => { setSearch(""); setFilterSubject(""); setFilterStatus(""); setFilterPriority(""); setFilterDate("") }}>
                {t("studyPlanner.clearFilters")}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Session list */}
      <section className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
            <BookOpen className="mx-auto mb-3 size-8 text-muted-foreground" aria-hidden />
            <p className="text-sm font-medium text-foreground">{sessions.length === 0 ? t("studyPlanner.noSessions") : t("studyPlanner.noResults")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{sessions.length === 0 ? t("studyPlanner.noSessionsHint") : ""}</p>
          </div>
        ) : (
          filtered.map((s) => {
            const st = getStatus(s, new Date())
            return (
              <article key={s.id} className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-foreground">{s.subject}</h3>
                      {statusBadge(st)}
                      {priorityBadge(s.priority)}
                    </div>
                    <p className="text-sm text-muted-foreground">{s.topic}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" aria-hidden />{s.date}</span>
                      <span className="inline-flex items-center gap-1"><Clock3 className="size-3.5" aria-hidden />{s.startTime} - {s.endTime} ({formatDuration(durationMinutes(s.startTime, s.endTime), t("studyPlanner.hours"), t("studyPlanner.minutes"))})</span>
                    </div>
                    {s.notes && <p className="text-sm text-muted-foreground">{s.notes}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2 sm:shrink-0">
                    <Button type="button" variant="outline" size="sm" onClick={() => toggleCompleted(s.id)}>
                      {st === "completed" ? <XCircle className="size-4" aria-hidden /> : <CheckCircle2 className="size-4" aria-hidden />}
                      {st === "completed" ? t("studyPlanner.markUpcoming") : t("studyPlanner.markCompleted")}
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => openEdit(s)}>
                      <Pencil className="size-4" aria-hidden />{t("studyPlanner.edit")}
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => setDeleteId(s.id)}>
                      <Trash2 className="size-4" aria-hidden />{t("studyPlanner.delete")}
                    </Button>
                  </div>
                </div>
              </article>
            )
          })
        )}
      </section>

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={t("studyPlanner.confirmDelete")}> 
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-lg">
            <h2 className="text-lg font-semibold">{t("studyPlanner.confirmDelete")}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t("studyPlanner.confirmDeleteDesc")}</p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeleteId(null)}>{t("studyPlanner.cancel")}</Button>
              <Button type="button" onClick={confirmDelete}>{t("studyPlanner.delete")}</Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

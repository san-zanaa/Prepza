"use client"

import { useEffect, useId, useMemo, useState, useSyncExternalStore, type FormEvent } from "react"
import Link from "next/link"
import { ArrowLeft, CalendarDays, CheckCircle2, ClipboardList, Pencil, Plus, Trash2 } from "lucide-react"
import { DateField } from "@/components/tools/calc-kit/DateField"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { assignmentDeadline, isOverdue, localDateKey, readAssignments, remainingCalendarDays, serverAssignments, subscribeAssignments, writeAssignments, type Assignment, type AssignmentInput, type AssignmentPriority, type AssignmentStatus } from "@/lib/assignment-tracker"

const blank: AssignmentInput = { title: "", subject: "", instructions: "", date: "", time: "", priority: "medium", status: "notStarted", notes: "" }
type View = "all" | "upcoming" | "today" | "overdue" | "completed"
type Sort = "nearest" | "furthest" | "highest" | "recent"
const priorities: AssignmentPriority[] = ["low", "medium", "high"]
const statuses: AssignmentStatus[] = ["notStarted", "inProgress", "completed"]

export function AssignmentTrackerTool() {
  const { t, language } = useTranslations()
  const assignments = useSyncExternalStore(subscribeAssignments, readAssignments, serverAssignments)
  const [form, setForm] = useState<AssignmentInput>(blank)
  const [editing, setEditing] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<"required" | "invalidTime" | "storageError" | null>(null)
  const [notice, setNotice] = useState<"saved" | "deleted" | "statusSaved" | null>(null)
  const [view, setView] = useState<View>("all")
  const [search, setSearch] = useState("")
  const [subject, setSubject] = useState("")
  const [priority, setPriority] = useState<AssignmentPriority | "all">("all")
  const [status, setStatus] = useState<AssignmentStatus | "all">("all")
  const [filterDate, setFilterDate] = useState("")
  const [sort, setSort] = useState<Sort>("nearest")
  const [now, setNow] = useState(() => Date.now())
  const formId = useId()
  useEffect(() => {
    const current = Date.now()
    const nextDay = new Date(current); nextDay.setHours(24, 0, 0, 0)
    const next = assignments.reduce((nearest, item) => { const deadline = assignmentDeadline(item); return item.status !== "completed" && deadline !== null && deadline > current ? Math.min(nearest, deadline) : nearest }, nextDay.getTime())
    const timeout = setTimeout(() => setNow(Date.now()), Math.min(Math.max(next - current + 30, 30), 2147483647))
    const wake = () => { if (document.visibilityState === "visible") setNow(Date.now()) }
    document.addEventListener("visibilitychange", wake)
    return () => { clearTimeout(timeout); document.removeEventListener("visibilitychange", wake) }
  }, [assignments, now])
  const subjects = useMemo(() => [...new Set(assignments.map(item => item.subject))].sort((a, b) => a.localeCompare(b, language === "bn" ? "bn-BD" : "en")), [assignments, language])
  const today = localDateKey(now)
  const stats = { total: assignments.length, notStarted: assignments.filter(item => item.status === "notStarted").length, inProgress: assignments.filter(item => item.status === "inProgress").length, completed: assignments.filter(item => item.status === "completed").length, overdue: assignments.filter(item => isOverdue(item, now)).length }
  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase()
    const ranks: Record<AssignmentPriority, number> = { low: 0, medium: 1, high: 2 }
    return assignments.filter(item => {
      const overdue = isOverdue(item, now)
      if (view === "upcoming" && (item.status === "completed" || overdue)) return false
      if (view === "today" && (item.status === "completed" || item.date !== today)) return false
      if (view === "overdue" && !overdue) return false
      if (view === "completed" && item.status !== "completed") return false
      if (needle && !`${item.title}\n${item.subject}`.toLocaleLowerCase().includes(needle)) return false
      if (subject && item.subject !== subject) return false
      if (priority !== "all" && item.priority !== priority) return false
      if (status !== "all" && item.status !== status) return false
      if (filterDate && item.date !== filterDate) return false
      return true
    }).sort((a, b) => {
      const dateDifference = (assignmentDeadline(a) ?? 0) - (assignmentDeadline(b) ?? 0)
      if (sort === "furthest") return -dateDifference
      if (sort === "highest") return ranks[b.priority] - ranks[a.priority] || dateDifference
      if (sort === "recent") return b.createdAt - a.createdAt || b.id.localeCompare(a.id)
      return dateDifference
    })
  }, [assignments, view, search, subject, priority, status, filterDate, sort, now, today])
  const number = (value: number) => localizeNumber(value, language)
  const localDigits = (value: string) => value.replace(/\d/g, digit => number(Number(digit)))
  const control = "w-full rounded-md border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  function update<K extends keyof AssignmentInput>(key: K, value: AssignmentInput[K]) { setForm(current => ({ ...current, [key]: value })); setError(null) }
  function closeForm() { setShowForm(false); setEditing(null); setForm(blank); setError(null) }
  function edit(item: Assignment) { setForm({ title: item.title, subject: item.subject, instructions: item.instructions, date: item.date, time: item.time, priority: item.priority, status: item.status, notes: item.notes }); setEditing(item.id); setError(null); setNotice(null); setShowForm(true) }
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!form.title.trim() || !form.subject.trim() || !form.date) { setError("required"); return }
    if (assignmentDeadline(form) === null) { setError("invalidTime"); return }
    const current = readAssignments()
    const existing = editing ? current.find(item => item.id === editing) : undefined
    if (editing && !existing) { setError("storageError"); return }
    const normalized = { ...form, title: form.title.trim(), subject: form.subject.trim(), instructions: form.instructions.trim(), notes: form.notes.trim() }
    const createdAt = existing?.createdAt ?? current.reduce((latest, value) => Math.max(latest, value.createdAt + 1), Date.now())
    const item: Assignment = { ...normalized, id: existing?.id ?? (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`), createdAt }
    const next = existing ? current.map(value => value.id === existing.id ? item : value) : [...current, item]
    if (!writeAssignments(next)) { setError("storageError"); return }
    setNotice("saved"); setNow(Date.now()); closeForm()
  }
  function remove(item: Assignment) {
    if (!window.confirm(t("assignment.confirmDelete"))) return
    if (!writeAssignments(readAssignments().filter(value => value.id !== item.id))) { setError("storageError"); setNotice(null); return }
    if (editing === item.id) closeForm()
    setNotice("deleted"); setNow(Date.now())
  }
  function updateStatus(item: Assignment, next: AssignmentStatus) {
    const current = readAssignments()
    if (!current.some(value => value.id === item.id) || !writeAssignments(current.map(value => value.id === item.id ? { ...value, status: next } : value))) { setError("storageError"); setNotice(null); return }
    setError(null); setNotice("statusSaved"); setNow(Date.now())
  }
  function clearFilters() { setView("all"); setSearch(""); setSubject(""); setPriority("all"); setStatus("all"); setFilterDate("") }
  return <main className="mx-auto flex w-full max-w-6xl flex-col gap-6"><header className="space-y-3"><Link href="/" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><div className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-2xl font-semibold">{t("assignment.name")}</h1><p className="mt-1 text-sm text-muted-foreground">{t("assignment.description")}</p></div><Button type="button" onClick={() => { setEditing(null); setForm(blank); setError(null); setNotice(null); setShowForm(true) }}><Plus aria-hidden />{t("assignment.add")}</Button></div></header>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{(["total", "notStarted", "inProgress", "completed", "overdue"] as const).map(key => <div key={key} className="rounded-xl border border-border bg-surface p-4"><p className="text-sm text-muted-foreground">{t(`assignment.${key}`)}</p><p className={`mt-2 text-2xl font-semibold ${key === "overdue" && stats[key] ? "text-destructive" : ""}`}>{number(stats[key])}</p></div>)}</div>
    <div aria-live="polite">{notice && <p className="text-sm text-positive">{t(`assignment.${notice}`)}</p>}{error === "storageError" && !showForm && <p role="alert" className="text-sm text-destructive">{t("assignment.storageError")}</p>}</div>
    {showForm && <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"><h2 className="text-lg font-semibold">{t(editing ? "assignment.edit" : "assignment.add")}</h2><form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2"><label className="block space-y-1.5 text-sm font-medium" htmlFor={`${formId}-title`}>{t("assignment.title")} *<input id={`${formId}-title`} className={control} value={form.title} maxLength={120} required aria-invalid={error === "required" && !form.title.trim() || undefined} onChange={event => update("title", event.target.value)} /></label><label className="block space-y-1.5 text-sm font-medium">{t("assignment.subject")} *<input className={control} value={form.subject} maxLength={80} required aria-invalid={error === "required" && !form.subject.trim() || undefined} onChange={event => update("subject", event.target.value)} /></label><label className="block space-y-1.5 text-sm font-medium sm:col-span-2">{t("assignment.instructions")}<textarea className={`${control} min-h-20 resize-y`} value={form.instructions} maxLength={1000} onChange={event => update("instructions", event.target.value)} /></label><DateField label={t("assignment.dueDate")} value={form.date} currentYear={2100} error={error === "invalidTime" && assignmentDeadline({ date: form.date, time: "" }) === null ? "invalidDate" : undefined} onChange={value => update("date", value)} /><label className="block space-y-1.5 text-sm font-medium">{t("assignment.dueTime")}<input className={control} type="time" value={form.time} onChange={event => update("time", event.target.value)} /></label><label className="block space-y-1.5 text-sm font-medium">{t("assignment.priority")}<select className={control} value={form.priority} onChange={event => update("priority", event.target.value as AssignmentPriority)}>{priorities.map(value => <option key={value} value={value}>{t(`assignment.${value}`)}</option>)}</select></label><label className="block space-y-1.5 text-sm font-medium">{t("assignment.status")}<select className={control} value={form.status} onChange={event => update("status", event.target.value as AssignmentStatus)}>{statuses.map(value => <option key={value} value={value}>{t(`assignment.${value}`)}</option>)}</select></label><label className="block space-y-1.5 text-sm font-medium sm:col-span-2">{t("assignment.notes")}<textarea className={`${control} min-h-20 resize-y`} value={form.notes} maxLength={1000} onChange={event => update("notes", event.target.value)} /></label><p className="text-xs text-muted-foreground sm:col-span-2">{t("assignment.noTimeHint")}</p>{error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{t(`assignment.${error}`)}</p>}<div className="flex gap-2 sm:col-span-2"><Button type="submit">{t("assignment.save")}</Button><Button type="button" variant="outline" onClick={closeForm}>{t("assignment.cancel")}</Button></div></form></section>}
    {assignments.length > 0 ? <><div role="group" aria-label={t("assignment.views")} className="flex flex-wrap gap-2">{(["all", "upcoming", "today", "overdue", "completed"] as const).map(value => <Button key={value} type="button" variant={view === value ? "default" : "outline"} aria-pressed={view === value} onClick={() => setView(value)}>{t(`assignment.${value}`)}</Button>)}</div><section className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-3"><label className="block space-y-1 text-sm">{t("assignment.search")}<input className={control} value={search} onChange={event => setSearch(event.target.value)} /></label><label className="block space-y-1 text-sm">{t("assignment.subject")}<select className={control} value={subject} onChange={event => setSubject(event.target.value)}><option value="">{t("assignment.allSubjects")}</option>{subjects.map(value => <option key={value} value={value}>{value}</option>)}</select></label><label className="block space-y-1 text-sm">{t("assignment.priority")}<select className={control} value={priority} onChange={event => setPriority(event.target.value as AssignmentPriority | "all")}><option value="all">{t("assignment.allPriorities")}</option>{priorities.map(value => <option key={value} value={value}>{t(`assignment.${value}`)}</option>)}</select></label><label className="block space-y-1 text-sm">{t("assignment.status")}<select className={control} value={status} onChange={event => setStatus(event.target.value as AssignmentStatus | "all")}><option value="all">{t("assignment.allStatuses")}</option>{statuses.map(value => <option key={value} value={value}>{t(`assignment.${value}`)}</option>)}</select></label><DateField label={t("assignment.filterDate")} value={filterDate} currentYear={2100} onChange={setFilterDate} /><label className="block space-y-1 text-sm">{t("assignment.sort")}<select className={control} value={sort} onChange={event => setSort(event.target.value as Sort)}>{(["nearest", "furthest", "highest", "recent"] as const).map(value => <option key={value} value={value}>{t(`assignment.${value}`)}</option>)}</select></label><Button type="button" variant="outline" onClick={clearFilters}>{t("assignment.clearFilters")}</Button></section>
      {filtered.length ? <ul className="grid gap-3 lg:grid-cols-2">{filtered.map(item => { const overdue = isOverdue(item, now), dueToday = item.status !== "completed" && item.date === today, days = remainingCalendarDays(item.date, now); return <li key={item.id} className={`space-y-3 rounded-xl border bg-surface p-4 shadow-[var(--shadow-card)] ${overdue ? "border-destructive" : "border-border"}`}><div className="flex flex-wrap items-start gap-3"><div className="min-w-0 flex-1"><h2 className="break-words font-semibold">{item.title}</h2><p className="mt-1 break-words text-sm text-muted-foreground">{item.subject}</p></div><div className="flex gap-1"><Button type="button" variant="ghost" size="icon" aria-label={`${t("assignment.edit")}: ${item.title}`} onClick={() => edit(item)}><Pencil aria-hidden /></Button><Button type="button" variant="ghost" size="icon" aria-label={`${t("assignment.delete")}: ${item.title}`} onClick={() => remove(item)}><Trash2 aria-hidden /></Button></div></div><div className="flex flex-wrap items-center gap-2 text-xs"><span className={`rounded-full border px-2 py-0.5 font-medium ${item.priority === "high" ? "border-destructive text-destructive" : "border-border text-muted-foreground"}`}>{t(`assignment.${item.priority}`)}</span>{overdue && <span className="rounded-full border border-destructive px-2 py-0.5 font-medium text-destructive">{t("assignment.overdue")}</span>}{dueToday && <span className="rounded-full border border-primary px-2 py-0.5 font-medium">{t("assignment.today")}</span>}{!overdue && !dueToday && item.status !== "completed" && days > 0 && <span className="text-muted-foreground">{days === 1 ? t("assignment.daysOne") : t("assignment.daysOther").replace("{count}", number(days))}</span>}</div><p className="flex items-center gap-1.5 text-sm text-muted-foreground"><CalendarDays className="size-4 shrink-0" aria-hidden />{localDigits(item.date.split("-").reverse().join("/"))} · {item.time ? localDigits(item.time) : t("assignment.noTime")}</p>{item.instructions && <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{item.instructions}</p>}{item.notes && <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{item.notes}</p>}<div className="flex flex-wrap items-center gap-2"><label className="text-sm"><span className="sr-only">{`${t("assignment.changeStatus")}: ${item.title}`}</span><select className={control} value={item.status} onChange={event => updateStatus(item, event.target.value as AssignmentStatus)}>{statuses.map(value => <option key={value} value={value}>{t(`assignment.${value}`)}</option>)}</select></label>{item.status !== "completed" && <Button type="button" variant="outline" onClick={() => updateStatus(item, "completed")}><CheckCircle2 aria-hidden />{t("assignment.markCompleted")}</Button>}</div></li> })}</ul> : <p className="rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground">{t("assignment.noResults")}</p>}</> : <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center"><ClipboardList className="mx-auto mb-3 size-8 text-muted-foreground" aria-hidden /><p className="font-medium">{t("assignment.empty")}</p><p className="mt-1 text-sm text-muted-foreground">{t("assignment.emptyHint")}</p></div>}
  </main>
}

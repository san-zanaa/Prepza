"use client"

import { useEffect, useId, useMemo, useState, useSyncExternalStore, type FormEvent } from "react"
import Link from "next/link"
import { ArrowLeft, CalendarDays, Clock, MapPin, Pencil, Plus, Trash2 } from "lucide-react"
import { DateField } from "@/components/tools/calc-kit/DateField"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { countdownParts } from "@/lib/countdown-calculator"
import { examDeadline, examIsToday, readExams, serverExams, subscribeExams, writeExams, type Exam, type ExamInput } from "@/lib/exam-countdown"

const blank: ExamInput = { name: "", subject: "", date: "", time: "", location: "", notes: "" }
type SortMode = "nearest" | "furthest" | "subject" | "name"
const clockListeners = new Set<() => void>()
let clockValue = 0
let clockTimer: ReturnType<typeof setInterval> | undefined
function subscribeClock(listener: () => void) {
  clockListeners.add(listener)
  if (!clockTimer) {
    clockValue = Date.now()
    clockTimer = setInterval(() => { clockValue = Date.now(); for (const notify of clockListeners) notify() }, 1000)
  }
  return () => { clockListeners.delete(listener); if (!clockListeners.size && clockTimer) { clearInterval(clockTimer); clockTimer = undefined } }
}
const readClock = () => clockValue
const serverClock = () => 0

function Countdown({ target }: { target: number }) {
  const { t, language } = useTranslations()
  const now = useSyncExternalStore(subscribeClock, readClock, serverClock)
  const parts = countdownParts(target, now || target)
  return <div aria-label={t("examCountdown.countdown")} className="grid grid-cols-4 gap-2">{(["days", "hours", "minutes", "seconds"] as const).map(unit => <div key={unit} className="rounded-lg bg-muted/50 px-2 py-2 text-center"><span className="block text-lg font-semibold tabular-nums">{localizeNumber(parts[unit], language)}</span><span className="text-xs text-muted-foreground">{t(`examCountdown.${unit}`)}</span></div>)}</div>
}

export function ExamCountdownTool() {
  const { t, language } = useTranslations()
  const exams = useSyncExternalStore(subscribeExams, readExams, serverExams)
  const [form, setForm] = useState<ExamInput>(blank)
  const [editing, setEditing] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [sort, setSort] = useState<SortMode>("nearest")
  const [error, setError] = useState<"required" | "invalidTime" | "storageError" | null>(null)
  const [notice, setNotice] = useState<"saved" | "deleted" | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const formId = useId()
  // Dashboard state only changes at a date/deadline boundary, not on each timer tick.
  useEffect(() => {
    const current = Date.now()
    const nextDay = new Date(current); nextDay.setHours(24, 0, 0, 0)
    const deadlines = exams.map(exam => examDeadline(exam)).filter((value): value is number => value !== null && value > current)
    const next = Math.min(nextDay.getTime(), ...deadlines)
    const timeout = setTimeout(() => setNow(Date.now()), Math.min(Math.max(next - current + 30, 30), 2147483647))
    const wake = () => { if (document.visibilityState === "visible") setNow(Date.now()) }
    document.addEventListener("visibilitychange", wake)
    return () => { clearTimeout(timeout); document.removeEventListener("visibilitychange", wake) }
  }, [exams, now])
  const sorted = useMemo(() => {
    const locale = language === "bn" ? "bn-BD" : "en"
    return [...exams].sort((a, b) => {
      const difference = (examDeadline(a) ?? 0) - (examDeadline(b) ?? 0)
      if (sort === "name") return a.name.localeCompare(b.name, locale) || difference
      if (sort === "subject") return a.subject.localeCompare(b.subject, locale) || difference
      return sort === "furthest" ? -difference : difference
    })
  }, [exams, sort, language])
  const upcoming = sorted.filter(exam => (examDeadline(exam) ?? 0) > now)
  const completed = sorted.filter(exam => (examDeadline(exam) ?? 0) <= now)
  const nearest = upcoming.reduce<Exam | null>((best, exam) => !best || (examDeadline(exam) ?? Infinity) < (examDeadline(best) ?? Infinity) ? exam : best, null)
  const number = (value: number) => localizeNumber(value, language)
  const localDigits = (value: string) => value.replace(/\d/g, digit => localizeNumber(Number(digit), language))
  const fieldClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  function update<K extends keyof ExamInput>(key: K, value: ExamInput[K]) { setForm(current => ({ ...current, [key]: value })); setError(null) }
  function closeForm() { setShowForm(false); setEditing(null); setForm(blank); setError(null) }
  function openEdit(exam: Exam) { setForm({ name: exam.name, subject: exam.subject, date: exam.date, time: exam.time, location: exam.location, notes: exam.notes }); setEditing(exam.id); setError(null); setNotice(null); setShowForm(true) }
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!form.name.trim() || !form.date) { setError("required"); return }
    if (examDeadline(form) === null) { setError("invalidTime"); return }
    const current = readExams()
    const normalized = { ...form, name: form.name.trim(), subject: form.subject.trim(), location: form.location.trim(), notes: form.notes.trim() }
    const id = editing ?? (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`)
    const next = editing ? current.map(exam => exam.id === editing ? { ...normalized, id } : exam) : [...current, { ...normalized, id }]
    if (editing && !current.some(exam => exam.id === editing)) { setError("storageError"); return }
    if (!writeExams(next)) { setError("storageError"); return }
    setNotice("saved"); setNow(Date.now()); closeForm()
  }
  function remove(exam: Exam) {
    if (!window.confirm(t("examCountdown.confirmDelete"))) return
    if (!writeExams(readExams().filter(item => item.id !== exam.id))) { setError("storageError"); setNotice(null); return }
    if (editing === exam.id) closeForm()
    setNotice("deleted"); setNow(Date.now())
  }
  function renderExam(exam: Exam, isCompleted: boolean) {
    const target = examDeadline(exam)!
    const isNearest = !isCompleted && nearest?.id === exam.id
    return <li key={exam.id} className={`space-y-4 rounded-xl border bg-surface p-4 shadow-[var(--shadow-card)] ${isNearest ? "border-primary" : "border-border"}`}><div className="flex flex-wrap items-start gap-3"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="break-words font-semibold">{exam.name}</h3>{isNearest && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">{t("examCountdown.nearestBadge")}</span>}{examIsToday(exam.date, now) && <span className="rounded-full border border-primary px-2 py-0.5 text-xs font-medium">{t("examCountdown.today")}</span>}{isCompleted && <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium">{t("examCountdown.finished")}</span>}</div>{exam.subject && <p className="mt-1 break-words text-sm text-muted-foreground">{exam.subject}</p>}</div><div className="flex gap-1"><Button type="button" variant="ghost" size="icon" aria-label={`${t("examCountdown.edit")}: ${exam.name}`} onClick={() => openEdit(exam)}><Pencil aria-hidden /></Button><Button type="button" variant="ghost" size="icon" aria-label={`${t("examCountdown.delete")}: ${exam.name}`} onClick={() => remove(exam)}><Trash2 aria-hidden /></Button></div></div>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground"><span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden />{localDigits(exam.date.split("-").reverse().join("/"))}</span><span className="inline-flex items-center gap-1.5"><Clock className="size-4" aria-hidden />{exam.time ? localDigits(exam.time) : t("examCountdown.allDay")}</span>{exam.location && <span className="inline-flex items-center gap-1.5 break-all"><MapPin className="size-4 shrink-0" aria-hidden />{exam.location}</span>}</div>{!isCompleted && <Countdown target={target} />}{exam.notes && <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{exam.notes}</p>}</li>
  }
  return <main className="mx-auto flex w-full max-w-6xl flex-col gap-6"><header className="space-y-3"><Link href="/" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><div className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-2xl font-semibold">{t("examCountdown.name")}</h1><p className="mt-1 text-sm text-muted-foreground">{t("examCountdown.description")}</p></div><Button type="button" onClick={() => { setEditing(null); setForm(blank); setError(null); setNotice(null); setShowForm(true) }}><Plus aria-hidden />{t("examCountdown.add")}</Button></div></header>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[[t("examCountdown.total"), number(exams.length)], [t("examCountdown.upcoming"), number(upcoming.length)], [t("examCountdown.completed"), number(completed.length)], [t("examCountdown.nearest"), nearest?.name ?? t("examCountdown.none")]].map(([label, value]) => <div key={label} className="min-w-0 rounded-xl border border-border bg-surface p-4"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 break-words text-xl font-semibold">{value}</p></div>)}</div>
    <div aria-live="polite">{notice && <p className="text-sm text-positive">{t(`examCountdown.${notice}`)}</p>}{error === "storageError" && !showForm && <p role="alert" className="text-sm text-destructive">{t("examCountdown.storageError")}</p>}</div>
    {showForm && <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"><h2 className="text-lg font-semibold">{t(editing ? "examCountdown.edit" : "examCountdown.add")}</h2><form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2"><label className="block space-y-1.5 text-sm font-medium" htmlFor={`${formId}-name`}>{t("examCountdown.examName")} *<input id={`${formId}-name`} className={fieldClass} value={form.name} maxLength={120} required aria-invalid={error === "required" && !form.name.trim() || undefined} onChange={event => update("name", event.target.value)} /></label><label className="block space-y-1.5 text-sm font-medium">{t("examCountdown.subject")}<input className={fieldClass} value={form.subject} maxLength={80} onChange={event => update("subject", event.target.value)} /></label><DateField label={t("examCountdown.date")} value={form.date} currentYear={2100} error={error === "invalidTime" && examDeadline({ date: form.date, time: "" }) === null ? "invalidDate" : undefined} onChange={value => update("date", value)} /><label className="block space-y-1.5 text-sm font-medium">{t("examCountdown.time")}<input className={fieldClass} type="time" value={form.time} onChange={event => update("time", event.target.value)} /></label><label className="block space-y-1.5 text-sm font-medium">{t("examCountdown.location")}<input className={fieldClass} value={form.location} maxLength={120} onChange={event => update("location", event.target.value)} /></label><label className="block space-y-1.5 text-sm font-medium">{t("examCountdown.notes")}<textarea className={`${fieldClass} min-h-20 resize-y`} value={form.notes} maxLength={1000} onChange={event => update("notes", event.target.value)} /></label><p className="text-xs text-muted-foreground sm:col-span-2">{t("examCountdown.noTimeHint")} {t("examCountdown.local")}</p>{error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{t(`examCountdown.${error}`)}</p>}<div className="flex gap-2 sm:col-span-2"><Button type="submit">{t("examCountdown.save")}</Button><Button type="button" variant="outline" onClick={closeForm}>{t("examCountdown.cancel")}</Button></div></form></section>}
    {exams.length > 0 ? <><label className="flex max-w-xs flex-col gap-1 text-sm font-medium">{t("examCountdown.sort")}<select className={fieldClass} value={sort} onChange={event => setSort(event.target.value as SortMode)}><option value="nearest">{t("examCountdown.nearestSort")}</option><option value="furthest">{t("examCountdown.furthestSort")}</option><option value="subject">{t("examCountdown.subjectSort")}</option><option value="name">{t("examCountdown.nameSort")}</option></select></label><section className="space-y-3"><h2 className="text-lg font-semibold">{t("examCountdown.upcoming")}</h2>{upcoming.length ? <ul className="grid gap-3 lg:grid-cols-2">{upcoming.map(exam => renderExam(exam, false))}</ul> : <p className="text-sm text-muted-foreground">{t("examCountdown.emptyUpcoming")}</p>}</section><section className="space-y-3"><h2 className="text-lg font-semibold">{t("examCountdown.completed")}</h2>{completed.length ? <ul className="grid gap-3 lg:grid-cols-2">{completed.map(exam => renderExam(exam, true))}</ul> : <p className="text-sm text-muted-foreground">{t("examCountdown.emptyCompleted")}</p>}</section></> : <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center"><CalendarDays className="mx-auto mb-3 size-8 text-muted-foreground" aria-hidden /><p className="font-medium">{t("examCountdown.empty")}</p><p className="mt-1 text-sm text-muted-foreground">{t("examCountdown.emptyHint")}</p></div>}
  </main>
}

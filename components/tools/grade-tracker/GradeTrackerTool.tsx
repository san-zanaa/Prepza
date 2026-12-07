"use client"

import { useEffect, useMemo, useState } from "react"
import { BarChart3, BookOpen, Pencil, Plus, Search, Trash2, X, TrendingUp, Award } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import {
  DEFAULT_SCALE, calcLetter, improvementInfo, loadResults, loadScale, makeId, overallStats,
  percentage, saveResults, saveScale, sortResults, subjectStats, trendPoints, validateMarks,
  type ExamType, type GradeInput, type GradeResult, type GradeScaleConfig,
} from "@/lib/grade-tracker"

type SortKey = "newest" | "oldest" | "highest" | "lowest"
const EXAM_TYPES: ExamType[] = ["class_test","quiz","assignment","midterm","final","model_test","other"]

const emptyForm = (): GradeInput => ({
  examName: "", subject: "", examType: "class_test", obtained: 0, total: 100, date: "", manualGrade: "", notes: "",
})

export function GradeTrackerTool() {
  const { t, language } = useTranslations()
  const n = (v: number) => localizeNumber(v, language)
  const [results, setResults] = useState<GradeResult[]>([])
  const [scale, setScale] = useState<GradeScaleConfig>({ enabled: false, rows: DEFAULT_SCALE })
  const [loaded, setLoaded] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<GradeInput>(emptyForm())
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [filterSubject, setFilterSubject] = useState("")
  const [filterType, setFilterType] = useState<"" | ExamType>("")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")
  const [sort, setSort] = useState<SortKey>("newest")

  useEffect(() => { const r = loadResults(); const sc = loadScale(); const timer = window.setTimeout(()=>{ setResults(r); setScale(sc); setLoaded(true) },0); return ()=>window.clearTimeout(timer) }, [])
  useEffect(() => { if (loaded) saveResults(results) }, [results, loaded])
  useEffect(() => { if (loaded) saveScale(scale) }, [scale, loaded])

  const stats = useMemo(() => overallStats(results), [results])
  const bySubject = useMemo(() => subjectStats(results), [results])
  const trend = useMemo(() => trendPoints(results), [results])
  const improvement = useMemo(() => improvementInfo(results), [results])
  const subjects = useMemo(() => [...new Set(results.map(r=>r.subject.trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b)), [results])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const items = results.filter((r) => {
      if (filterSubject && r.subject !== filterSubject) return false
      if (filterType && r.examType !== filterType) return false
      if (fromDate && r.date < fromDate) return false
      if (toDate && r.date > toDate) return false
      if (q) { const hay = `${r.examName} ${r.subject}`.toLowerCase(); if (!hay.includes(q)) return false }
      return true
    })
    return sortResults(items, sort)
  }, [results, search, filterSubject, filterType, fromDate, toDate, sort])

  const control = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  const labelCls = "block space-y-1 text-sm"
  const typeLabel = (k: ExamType) => t(`gradeTracker.${k === "class_test" ? "classTest" : k === "model_test" ? "modelTest" : k}`)

  function openCreate() { setForm(emptyForm()); setEditingId(null); setError(""); setNotice(""); setShowForm(true) }
  function openEdit(r: GradeResult) { setForm({ examName:r.examName, subject:r.subject, examType:r.examType, obtained:r.obtained, total:r.total, date:r.date, manualGrade:r.manualGrade, notes:r.notes }); setEditingId(r.id); setError(""); setNotice(""); setShowForm(true) }
  function resetForm() { setForm(emptyForm()); setEditingId(null); setError("") }

  function submit() {
    setError(""); setNotice("")
    const examName = form.examName.trim(); const subject = form.subject.trim()
    const obtained = Number(form.obtained); const total = Number(form.total)
    if (!examName || !subject || !form.date) { setError(t("gradeTracker.required")); return }
    if (!validateMarks(obtained, total)) { setError(t("gradeTracker.invalidMarks")); return }
    const nowIso = new Date().toISOString()
    if (editingId) {
      setResults((prev)=>prev.map(r=>r.id===editingId ? { ...r, ...form, examName, subject, obtained, total, updatedAt: nowIso } : r))
      setNotice(t("gradeTracker.updated"))
    } else {
      setResults((prev)=>[...prev, { id: makeId(), ...form, examName, subject, obtained, total, createdAt: nowIso, updatedAt: nowIso }])
      setNotice(t("gradeTracker.saved"))
    }
    setShowForm(false); resetForm()
  }
  function confirmDelete() {
    if (!deleteId) return
    setResults((prev)=>prev.filter(r=>r.id!==deleteId)); setDeleteId(null); setNotice(t("gradeTracker.deleted"))
  }

  const formPct = validateMarks(Number(form.obtained), Number(form.total)) ? percentage(Number(form.obtained), Number(form.total)) : null
  const formLetter = formPct !== null && scale.enabled ? calcLetter(formPct, scale.rows) : null

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">{t("gradeTracker.name")}</h1>
          <p className="text-sm text-muted-foreground">{t("gradeTracker.description")}</p>
        </div>
        <Button type="button" onClick={openCreate} className="w-full sm:w-auto"><Plus className="size-4" aria-hidden />{t("gradeTracker.add")}</Button>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: t("gradeTracker.totalExams"), value: n(stats.total), icon: BookOpen },
          { label: t("gradeTracker.average"), value: `${n(Math.round(stats.avg*10)/10)}%`, icon: TrendingUp },
          { label: t("gradeTracker.highest"), value: `${n(Math.round(stats.highest*10)/10)}%`, icon: Award },
          { label: t("gradeTracker.lowest"), value: stats.total ? `${n(Math.round(stats.lowest*10)/10)}%` : "—", icon: BarChart3 },
          { label: t("gradeTracker.subjectsTracked"), value: n(stats.subjects), icon: BookOpen },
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
            <h2 className="text-lg font-semibold">{editingId ? t("gradeTracker.editTitle") : t("gradeTracker.addTitle")}</h2>
            <button type="button" className="rounded-md p-1 text-muted-foreground hover:text-foreground" aria-label={t("gradeTracker.cancel")} onClick={()=>{setShowForm(false); resetForm()}}><X className="size-5" aria-hidden /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelCls}><span className="font-medium">{t("gradeTracker.examName")} *</span><input className={control} value={form.examName} onChange={(e)=>setForm({...form,examName:e.target.value})} placeholder={t("gradeTracker.examNamePlaceholder")} maxLength={80} /></label>
            <label className={labelCls}><span className="font-medium">{t("gradeTracker.subject")} *</span><input className={control} value={form.subject} onChange={(e)=>setForm({...form,subject:e.target.value})} placeholder={t("gradeTracker.subjectPlaceholder")} maxLength={60} /></label>
            <label className={labelCls}><span className="font-medium">{t("gradeTracker.examType")}</span><select className={control} value={form.examType} onChange={(e)=>setForm({...form,examType:e.target.value as ExamType})}>{EXAM_TYPES.map((et)=><option key={et} value={et}>{typeLabel(et)}</option>)}</select></label>
            <label className={labelCls}><span className="font-medium">{t("gradeTracker.obtained")} *</span><input type="number" min={0} className={control} value={form.obtained} onChange={(e)=>setForm({...form,obtained:Number(e.target.value)})} /></label>
            <label className={labelCls}><span className="font-medium">{t("gradeTracker.totalMarks")} *</span><input type="number" min={1} className={control} value={form.total} onChange={(e)=>setForm({...form,total:Number(e.target.value)})} /></label>
            <label className={labelCls}><span className="font-medium">{t("gradeTracker.examDate")} *</span><input type="date" className={control} value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})} /></label>
            <label className={labelCls}><span className="font-medium">{t("gradeTracker.gradeGpa")}</span><input className={control} value={form.manualGrade} onChange={(e)=>setForm({...form,manualGrade:e.target.value})} placeholder={t("gradeTracker.gradeGpaPlaceholder")} maxLength={20} /></label>
            <div className={labelCls}><span className="font-medium">{t("gradeTracker.percentage")}</span><div className="rounded-md border border-border bg-muted/30 px-3 py-2 text-sm">{formPct===null ? "—" : `${n(Math.round(formPct*10)/10)}%${formLetter ? ` (${formLetter})` : ""}`}</div></div>
            <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}><span className="font-medium">{t("gradeTracker.notes")}</span><textarea className={`${control} min-h-16 resize-y`} value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})} placeholder={t("gradeTracker.notesPlaceholder")} maxLength={200} /></label>
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" onClick={submit}>{editingId ? t("gradeTracker.save") : t("gradeTracker.add")}</Button>
            <Button type="button" variant="outline" onClick={()=>{setShowForm(false); resetForm()}}>{t("gradeTracker.cancel")}</Button>
          </div>
        </section>
      )}
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <h2 className="text-lg font-semibold">{t("gradeTracker.trend")}</h2>
          {trend.length < 2 ? <p className="mt-3 text-sm text-muted-foreground">{t("gradeTracker.notEnoughData")}</p> : <TrendChart points={trend.map(p=>({label:p.label,pct:p.pct}))} />}
        </section>
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <h2 className="text-lg font-semibold">{t("gradeTracker.subjectAverageChart")}</h2>
          {bySubject.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{t("gradeTracker.noData")}</p> : (
            <div className="mt-4 space-y-3">
              {bySubject.map((s)=>(
                <div key={s.subject} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-sm"><span className="truncate font-medium">{s.subject}</span><span className="text-muted-foreground">{n(Math.round(s.avg*10)/10)}%</span></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{width:`${Math.max(0,Math.min(100,s.avg))}%`}} /></div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <h2 className="text-lg font-semibold">{t("gradeTracker.subjectPerformance")}</h2>
          {bySubject.length===0 ? <p className="mt-3 text-sm text-muted-foreground">{t("gradeTracker.noData")}</p> : (
            <div className="mt-4 space-y-3">
              {bySubject.map((s)=>(
                <div key={s.subject} className="rounded-lg border border-border bg-background p-3">
                  <div className="flex items-center justify-between gap-2"><p className="font-medium">{s.subject}</p><p className="text-sm text-muted-foreground">{n(s.count)} {t("gradeTracker.exams")}</p></div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                    <div><p>{t("gradeTracker.avg")}</p><p className="text-sm font-medium text-foreground">{n(Math.round(s.avg*10)/10)}%</p></div>
                    <div><p>{t("gradeTracker.highest")}</p><p className="text-sm font-medium text-foreground">{n(Math.round(s.highest*10)/10)}%</p></div>
                    <div><p>{t("gradeTracker.lowest")}</p><p className="text-sm font-medium text-foreground">{n(Math.round(s.lowest*10)/10)}%</p></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <h2 className="text-lg font-semibold">{t("gradeTracker.summary")}</h2>
          <div className="mt-4 space-y-3 text-sm">
            <p><span className="text-muted-foreground">{t("gradeTracker.recentPerformance")}: </span><span className="font-medium">{stats.total ? `${n(Math.round(stats.avg*10)/10)}% ${t("gradeTracker.average").toLowerCase()}` : "—"}</span></p>
            <div>
              <p className="font-medium">{t("gradeTracker.improvement")}</p>
              {!improvement ? <p className="text-muted-foreground">{t("gradeTracker.notEnoughData")}</p> : (
                <p className={improvement.delta > 0 ? "text-positive" : improvement.delta < 0 ? "text-destructive" : "text-muted-foreground"}>
                  {improvement.delta > 0 ? t("gradeTracker.improved").replace("{value}", n(Math.round(improvement.delta*10)/10)) : improvement.delta < 0 ? t("gradeTracker.declined").replace("{value}", n(Math.round(Math.abs(improvement.delta)*10)/10)) : t("gradeTracker.noChange")}
                </p>
              )}
            </div>
            <div>
              <p className="font-medium">{t("gradeTracker.recentResults")}</p>
              {results.length===0 ? <p className="text-muted-foreground">{t("gradeTracker.noData")}</p> : (
                <ul className="mt-2 space-y-2">
                  {sortResults(results,"newest").slice(0,5).map((r)=>(
                    <li key={r.id} className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-2">
                      <div className="min-w-0"><p className="truncate font-medium">{r.examName}</p><p className="truncate text-xs text-muted-foreground">{r.subject}{r.date ? ` · ${r.date}` : ""}</p></div>
                      <span className="shrink-0 text-sm font-medium">{n(Math.round(percentage(r.obtained,r.total)*10)/10)}%</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t("gradeTracker.gradingScale")}</h2>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={scale.enabled} onChange={(e)=>setScale({...scale,enabled:e.target.checked})} />{t("gradeTracker.useScale")}</label>
        </div>
        <p className="text-sm text-muted-foreground">{t("gradeTracker.scaleHint")}</p>
        {scale.enabled && (
          <div className="space-y-2">
            {scale.rows.map((row, idx)=>(
              <div key={idx} className="grid grid-cols-[1fr_120px_auto] items-center gap-2">
                <input className={control} value={row.letter} onChange={(e)=>{ const rows=[...scale.rows]; rows[idx]={...rows[idx],letter:e.target.value}; setScale({...scale,rows}) }} placeholder={t("gradeTracker.letter")} />
                <input type="number" min={0} max={100} className={control} value={row.minPercent} onChange={(e)=>{ const rows=[...scale.rows]; rows[idx]={...rows[idx],minPercent:Number(e.target.value)}; setScale({...scale,rows}) }} placeholder={t("gradeTracker.minPercent")} />
                <Button type="button" variant="outline" size="sm" onClick={()=>setScale({...scale,rows:scale.rows.filter((_,i)=>i!==idx)})}><X className="size-4" aria-hidden /></Button>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={()=>setScale({...scale,rows:[...scale.rows,{letter:"",minPercent:0}]})}>{t("gradeTracker.addGradeRow")}</Button>
              <Button type="button" variant="outline" size="sm" onClick={()=>setScale({enabled:scale.enabled,rows:DEFAULT_SCALE})}>{t("gradeTracker.resetScale")}</Button>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <label className="block space-y-1 text-sm xl:col-span-2"><span className="font-medium">{t("gradeTracker.search")}</span><div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input className={`${control} pl-9`} value={search} onChange={(e)=>setSearch(e.target.value)} placeholder={t("gradeTracker.search")} /></div></label>
          <label className="block space-y-1 text-sm"><span className="font-medium">{t("gradeTracker.subject")}</span><select className={control} value={filterSubject} onChange={(e)=>setFilterSubject(e.target.value)}><option value="">{t("gradeTracker.filterSubject")}</option>{subjects.map((s)=><option key={s} value={s}>{s}</option>)}</select></label>
          <label className="block space-y-1 text-sm"><span className="font-medium">{t("gradeTracker.examType")}</span><select className={control} value={filterType} onChange={(e)=>setFilterType(e.target.value as ""|ExamType)}><option value="">{t("gradeTracker.filterType")}</option>{EXAM_TYPES.map((et)=><option key={et} value={et}>{typeLabel(et)}</option>)}</select></label>
          <label className="block space-y-1 text-sm"><span className="font-medium">{t("gradeTracker.fromDate")}</span><input type="date" className={control} value={fromDate} onChange={(e)=>setFromDate(e.target.value)} /></label>
          <label className="block space-y-1 text-sm"><span className="font-medium">{t("gradeTracker.toDate")}</span><input type="date" className={control} value={toDate} onChange={(e)=>setToDate(e.target.value)} /></label>
        </div>
        <div className="flex flex-wrap gap-3 items-end">
          <label className="block space-y-1 text-sm w-full max-w-xs"><span className="font-medium">{t("gradeTracker.sort")}</span><select className={control} value={sort} onChange={(e)=>setSort(e.target.value as SortKey)}><option value="newest">{t("gradeTracker.sortNewest")}</option><option value="oldest">{t("gradeTracker.sortOldest")}</option><option value="highest">{t("gradeTracker.sortHighest")}</option><option value="lowest">{t("gradeTracker.sortLowest")}</option></select></label>
          {(search||filterSubject||filterType||fromDate||toDate) && <Button type="button" variant="outline" size="sm" onClick={()=>{setSearch("");setFilterSubject("");setFilterType("");setFromDate("");setToDate("")}}>{t("gradeTracker.clearFilters")}</Button>}
        </div>
      </section>

      <section className="space-y-3">
        {filtered.length===0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
            <BarChart3 className="mx-auto mb-3 size-8 text-muted-foreground" aria-hidden />
            <p className="text-sm font-medium">{results.length===0 ? t("gradeTracker.noData") : t("gradeTracker.noResults")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{results.length===0 ? t("gradeTracker.noDataHint") : ""}</p>
          </div>
        ) : filtered.map((r)=>{
          const pct = percentage(r.obtained, r.total)
          const letter = scale.enabled ? calcLetter(pct, scale.rows) : null
          return (
            <article key={r.id} className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold">{r.examName}</h3>
                    <span className="inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">{typeLabel(r.examType)}</span>
                    {letter && <span className="inline-flex rounded-full bg-positive/10 px-2 py-0.5 text-[11px] font-medium text-positive">{t("gradeTracker.calculatedGrade")}: {letter}</span>}
                    {r.manualGrade && <span className="inline-flex rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{t("gradeTracker.manualGrade")}: {r.manualGrade}</span>}
                  </div>
                  <p className="text-sm text-muted-foreground">{r.subject}{r.date ? ` · ${r.date}` : ""}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <span>{n(r.obtained)} / {n(r.total)}</span>
                    <span className="font-medium">{n(Math.round(pct*10)/10)}%</span>
                  </div>
                  <div className="h-2 max-w-xs overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{width:`${Math.max(0,Math.min(100,pct))}%`}} /></div>
                  {r.notes && <p className="text-sm text-muted-foreground">{r.notes}</p>}
                </div>
                <div className="flex flex-wrap gap-2 sm:shrink-0">
                  <Button type="button" variant="outline" size="sm" onClick={()=>openEdit(r)}><Pencil className="size-4" aria-hidden />{t("gradeTracker.edit")}</Button>
                  <Button type="button" variant="outline" size="sm" onClick={()=>setDeleteId(r.id)}><Trash2 className="size-4" aria-hidden />{t("gradeTracker.delete")}</Button>
                </div>
              </div>
            </article>
          )
        })}
      </section>

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={t("gradeTracker.confirmDelete")}>
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-lg">
            <h2 className="text-lg font-semibold">{t("gradeTracker.confirmDelete")}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t("gradeTracker.confirmDeleteDesc")}</p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={()=>setDeleteId(null)}>{t("gradeTracker.cancel")}</Button>
              <Button type="button" onClick={confirmDelete}>{t("gradeTracker.delete")}</Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

function TrendChart({ points }: { points: { label: string; pct: number }[] }) {
  const w = 600, h = 220, pad = 28
  const maxY = 100
  const minY = 0
  const innerW = w - pad*2
  const innerH = h - pad*2
  const coords = points.map((p, i) => {
    const x = pad + (points.length === 1 ? innerW/2 : (i/(points.length-1))*innerW)
    const y = pad + innerH - ((Math.max(minY, Math.min(maxY, p.pct)) - minY)/(maxY-minY))*innerH
    return { x, y, ...p }
  })
  const line = coords.map((c,i)=>`${i===0?"M":"L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ")
  return (
    <div className="mt-4 overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="min-w-[320px] w-full">
        {[0,25,50,75,100].map((v)=>{
          const y = pad + innerH - (v/100)*innerH
          return <g key={v}><line x1={pad} y1={y} x2={w-pad} y2={y} stroke="currentColor" className="text-border" strokeDasharray="4 4" /><text x={4} y={y+4} fontSize="10" className="fill-muted-foreground">{v}</text></g>
        })}
        <path d={line} fill="none" stroke="var(--color-primary)" strokeWidth="2.5" />
        {coords.map((c,i)=>(<g key={i}><circle cx={c.x} cy={c.y} r="3.5" fill="var(--color-primary)" /><text x={c.x} y={h-6} fontSize="9" textAnchor="middle" className="fill-muted-foreground">{c.label.slice(0,8)}</text></g>))}
      </svg>
    </div>
  )
}

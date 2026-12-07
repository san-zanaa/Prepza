"use client"

import { useEffect, useMemo, useState } from "react"
import { CalendarDays, ChevronLeft, ChevronRight, Pencil, Plus, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import {
  EVENT_COLORS, daysRemaining, loadStore, makeId, monthMatrix, saveStore, semesterProgress, todayStr,
  type Course, type EventType, type Semester, type SemesterEvent, type SemesterStore,
} from "@/lib/semester-planner"

const EVENT_TYPES: EventType[] = ["exam","assignmentDeadline","quiz","presentation","project","holiday","class","other"]
type Tab = "overview" | "courses" | "events" | "calendar"

export function SemesterPlannerTool() {
  const { t, language } = useTranslations()
  const n = (v: number) => localizeNumber(v, language)
  const [store, setStore] = useState<SemesterStore>({ semesters: [], courses: [], events: [], activeSemesterId: "" })
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState<Tab>("overview")
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")

  // semester form
  const [showSemForm, setShowSemForm] = useState(false)
  const [editingSem, setEditingSem] = useState<string | null>(null)
  const [semForm, setSemForm] = useState({ name:"", academicYear:"", startDate:"", endDate:"", institution:"", notes:"" })
  const [deleteSemId, setDeleteSemId] = useState<string | null>(null)

  // course form
  const [showCourseForm, setShowCourseForm] = useState(false)
  const [editingCourse, setEditingCourse] = useState<string | null>(null)
  const [courseForm, setCourseForm] = useState({ name:"", code:"", teacher:"", credits:"", schedule:"", location:"", notes:"" })
  const [deleteCourseId, setDeleteCourseId] = useState<string | null>(null)

  // event form
  const [showEventForm, setShowEventForm] = useState(false)
  const [editingEvent, setEditingEvent] = useState<string | null>(null)
  const [eventForm, setEventForm] = useState({ title:"", type:"exam" as EventType, courseId:"", date:"", startTime:"", description:"" })
  const [deleteEventId, setDeleteEventId] = useState<string | null>(null)

  // filters
  const [search, setSearch] = useState("")
  const [filterCourse, setFilterCourse] = useState("")
  const [filterType, setFilterType] = useState<""|EventType>("")
  const [sortNearest, setSortNearest] = useState(true)

  // calendar
  const now = new Date()
  const [calYear, setCalYear] = useState(now.getFullYear())
  const [calMonth, setCalMonth] = useState(now.getMonth())

  useEffect(()=>{ const s=loadStore(); const timer=window.setTimeout(()=>{ setStore(s); setLoaded(true) },0); return ()=>window.clearTimeout(timer) },[])
  useEffect(()=>{ if(loaded) saveStore(store) },[store,loaded])

  const active = store.semesters.find(s=>s.id===store.activeSemesterId) || store.semesters[0] || null
  const activeId = active?.id || ""
  const courses = useMemo(()=>store.courses.filter(c=>c.semesterId===activeId),[store.courses,activeId])
  const events = useMemo(()=>store.events.filter(e=>e.semesterId===activeId),[store.events,activeId])
  const today = todayStr()

  function setActive(id: string) { setStore(p=>({...p, activeSemesterId:id})); setNotice("") }

  function openSemCreate(){ setSemForm({name:"",academicYear:"",startDate:"",endDate:"",institution:"",notes:""}); setEditingSem(null); setError(""); setNotice(""); setShowSemForm(true) }
  function openSemEdit(s: Semester){ setSemForm({name:s.name,academicYear:s.academicYear,startDate:s.startDate,endDate:s.endDate,institution:s.institution,notes:s.notes}); setEditingSem(s.id); setError(""); setNotice(""); setShowSemForm(true) }
  function saveSemester(){
    setError("")
    if(!semForm.name.trim()||!semForm.startDate||!semForm.endDate){ setError(t("semesterPlanner.required")); return }
    if(semForm.endDate <= semForm.startDate){ setError(t("semesterPlanner.invalidDate")); return }
    const nowIso=new Date().toISOString()
    if(editingSem){
      setStore(p=>({...p, semesters:p.semesters.map(s=>s.id===editingSem?{...s,...semForm,name:semForm.name.trim(),updatedAt:nowIso}:s)}))
      setNotice(t("semesterPlanner.updated"))
    } else {
      const sem: Semester = { id:makeId(), ...semForm, name:semForm.name.trim(), createdAt:nowIso, updatedAt:nowIso }
      setStore(p=>({...p, semesters:[...p.semesters, sem], activeSemesterId:p.activeSemesterId||sem.id}))
      setNotice(t("semesterPlanner.saved"))
    }
    setShowSemForm(false); setEditingSem(null)
  }
  function deleteSemester(){
    if(!deleteSemId) return
    setStore(p=>{
      const semesters=p.semesters.filter(s=>s.id!==deleteSemId)
      const courses=p.courses.filter(c=>c.semesterId!==deleteSemId)
      const events=p.events.filter(e=>e.semesterId!==deleteSemId)
      const activeSemesterId = p.activeSemesterId===deleteSemId ? (semesters[0]?.id||"") : p.activeSemesterId
      return { semesters, courses, events, activeSemesterId }
    })
    setDeleteSemId(null); setNotice(t("semesterPlanner.deleted"))
  }

  function openCourseCreate(){ setCourseForm({name:"",code:"",teacher:"",credits:"",schedule:"",location:"",notes:""}); setEditingCourse(null); setError(""); setNotice(""); setShowCourseForm(true) }
  function openCourseEdit(c: Course){ setCourseForm({name:c.name,code:c.code,teacher:c.teacher,credits:c.credits,schedule:c.schedule,location:c.location,notes:c.notes}); setEditingCourse(c.id); setError(""); setNotice(""); setShowCourseForm(true) }
  function saveCourse(){
    if(!activeId) return
    if(!courseForm.name.trim()){ setError(t("semesterPlanner.required")); return }
    const nowIso=new Date().toISOString()
    if(editingCourse){
      setStore(p=>({...p, courses:p.courses.map(c=>c.id===editingCourse?{...c,...courseForm,name:courseForm.name.trim(),updatedAt:nowIso}:c)}))
      setNotice(t("semesterPlanner.updated"))
    } else {
      const c: Course = { id:makeId(), semesterId:activeId, ...courseForm, name:courseForm.name.trim(), createdAt:nowIso, updatedAt:nowIso }
      setStore(p=>({...p, courses:[...p.courses,c]}))
      setNotice(t("semesterPlanner.saved"))
    }
    setShowCourseForm(false); setEditingCourse(null); setError("")
  }
  function deleteCourse(){
    if(!deleteCourseId) return
    setStore(p=>({...p, courses:p.courses.filter(c=>c.id!==deleteCourseId), events:p.events.map(e=>e.courseId===deleteCourseId?{...e,courseId:""}:e)}))
    setDeleteCourseId(null); setNotice(t("semesterPlanner.deleted"))
  }

  function openEventCreate(){ setEventForm({title:"",type:"exam",courseId:"",date:today,startTime:"",description:""}); setEditingEvent(null); setError(""); setNotice(""); setShowEventForm(true) }
  function openEventEdit(e: SemesterEvent){ setEventForm({title:e.title,type:e.type,courseId:e.courseId,date:e.date,startTime:e.startTime,description:e.description}); setEditingEvent(e.id); setError(""); setNotice(""); setShowEventForm(true) }
  function saveEvent(){
    if(!activeId) return
    if(!eventForm.title.trim()||!eventForm.date){ setError(t("semesterPlanner.required")); return }
    const nowIso=new Date().toISOString()
    if(editingEvent){
      setStore(p=>({...p, events:p.events.map(e=>e.id===editingEvent?{...e,...eventForm,title:eventForm.title.trim(),updatedAt:nowIso}:e)}))
      setNotice(t("semesterPlanner.updated"))
    } else {
      const ev: SemesterEvent = { id:makeId(), semesterId:activeId, ...eventForm, title:eventForm.title.trim(), createdAt:nowIso, updatedAt:nowIso }
      setStore(p=>({...p, events:[...p.events,ev]}))
      setNotice(t("semesterPlanner.saved"))
    }
    setShowEventForm(false); setEditingEvent(null); setError("")
  }
  function deleteEvent(){
    if(!deleteEventId) return
    setStore(p=>({...p, events:p.events.filter(e=>e.id!==deleteEventId)}))
    setDeleteEventId(null); setNotice(t("semesterPlanner.deleted"))
  }

  const upcoming = useMemo(()=> events.filter(e=>e.date>=today).sort((a,b)=> (a.date+a.startTime).localeCompare(b.date+b.startTime)), [events,today])
  const filteredEvents = useMemo(()=>{
    const q=search.trim().toLowerCase()
    const items = events.filter(e=>{
      if(filterCourse && e.courseId!==filterCourse) return false
      if(filterType && e.type!==filterType) return false
      if(q){ const hay=`${e.title} ${courses.find(c=>c.id===e.courseId)?.name||""}`.toLowerCase(); if(!hay.includes(q)) return false }
      return true
    })
    items.sort((a,b)=> (a.date+a.startTime).localeCompare(b.date+b.startTime))
    if(!sortNearest) items.reverse()
    return items
  },[events,search,filterCourse,filterType,sortNearest,courses])

  const stats = useMemo(()=>{
    const upcomingExams = upcoming.filter(e=>e.type==="exam").length
    const upcomingDeadlines = upcoming.filter(e=>e.type==="assignmentDeadline").length
    const remaining = active ? daysRemaining(active.endDate) : 0
    const progress = active ? semesterProgress(active.startDate, active.endDate) : 0
    return { courses: courses.length, events: events.length, upcomingExams, upcomingDeadlines, remaining, progress }
  },[courses,events,upcoming,active])

  const control = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  const labelCls = "block space-y-1 text-sm"
  const typeLabel = (k:EventType) => t(`semesterPlanner.${k==="assignmentDeadline"?"assignmentDeadline":k}`)
  const tabs: {id:Tab;label:string}[] = [
    {id:"overview",label:t("semesterPlanner.semesters")},
    {id:"courses",label:t("semesterPlanner.courses")},
    {id:"events",label:t("semesterPlanner.events")},
    {id:"calendar",label:t("semesterPlanner.calendar")},
  ]
  const monthNames = language==="bn"
    ? ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"]
    : ["January","February","March","April","May","June","July","August","September","October","November","December"]
  const weekDays = language==="bn" ? ["সোম","মঙ্গল","বুধ","বৃহ","শুক্র","শনি","রবি"] : ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
  const cells = monthMatrix(calYear, calMonth)
  const eventsByDate = useMemo(()=>{
    const m = new Map<string, SemesterEvent[]>()
    for(const e of events){ const arr=m.get(e.date)||[]; arr.push(e); m.set(e.date,arr) }
    return m
  },[events])

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">{t("semesterPlanner.name")}</h1>
          <p className="text-sm text-muted-foreground">{t("semesterPlanner.description")}</p>
          {active && <p className="text-sm"><span className="text-muted-foreground">{t("semesterPlanner.active")}:</span> <span className="font-medium">{active.name}</span> <span className="text-muted-foreground">({active.startDate} – {active.endDate})</span></p>}
        </div>
        <Button type="button" onClick={openSemCreate} className="w-full sm:w-auto"><Plus className="size-4" aria-hidden />{t("semesterPlanner.addSemester")}</Button>
      </header>

      {active && (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          {[
            {label:t("semesterPlanner.totalCourses"),value:n(stats.courses)},
            {label:t("semesterPlanner.totalEvents"),value:n(stats.events)},
            {label:t("semesterPlanner.upcomingExams"),value:n(stats.upcomingExams)},
            {label:t("semesterPlanner.upcomingDeadlines"),value:n(stats.upcomingDeadlines)},
            {label:t("semesterPlanner.daysRemaining"),value:n(stats.remaining)},
            {label:t("semesterPlanner.progress"),value:`${n(Math.round(stats.progress))}%`},
          ].map((c)=>(
            <div key={c.label} className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-muted-foreground">{c.label}</p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{c.value}</p>
            </div>
          ))}
        </section>
      )}

      {notice && <p role="status" className="rounded-lg border border-positive/20 bg-positive/10 px-3 py-2 text-sm text-positive">{notice}</p>}
      {error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {tabs.map(tb=>(<button key={tb.id} type="button" onClick={()=>setTab(tb.id)} className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${tab===tb.id?"border-primary bg-accent text-accent-foreground":"border-border bg-background text-muted-foreground"}`}>{tb.label}</button>))}
      </div>
      {tab==="overview" && (
        <section className="space-y-4">
          {showSemForm && (
            <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{editingSem?t("semesterPlanner.editSemester"):t("semesterPlanner.addSemester")}</h2><button type="button" className="rounded-md p-1 text-muted-foreground" onClick={()=>{setShowSemForm(false);setEditingSem(null)}}><X className="size-5" aria-hidden /></button></div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className={labelCls}><span className="font-medium">{t("semesterPlanner.semesterName")} *</span><input className={control} value={semForm.name} onChange={e=>setSemForm({...semForm,name:e.target.value})} /></label>
                <label className={labelCls}><span className="font-medium">{t("semesterPlanner.academicYear")}</span><input className={control} value={semForm.academicYear} onChange={e=>setSemForm({...semForm,academicYear:e.target.value})} /></label>
                <label className={labelCls}><span className="font-medium">{t("semesterPlanner.institution")}</span><input className={control} value={semForm.institution} onChange={e=>setSemForm({...semForm,institution:e.target.value})} /></label>
                <label className={labelCls}><span className="font-medium">{t("semesterPlanner.startDate")} *</span><input type="date" className={control} value={semForm.startDate} onChange={e=>setSemForm({...semForm,startDate:e.target.value})} /></label>
                <label className={labelCls}><span className="font-medium">{t("semesterPlanner.endDate")} *</span><input type="date" className={control} value={semForm.endDate} onChange={e=>setSemForm({...semForm,endDate:e.target.value})} /></label>
                <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}><span className="font-medium">{t("semesterPlanner.notes")}</span><textarea className={`${control} min-h-16 resize-y`} value={semForm.notes} onChange={e=>setSemForm({...semForm,notes:e.target.value})} /></label>
              </div>
              <div className="flex gap-2"><Button type="button" onClick={saveSemester}>{t("semesterPlanner.save")}</Button><Button type="button" variant="outline" onClick={()=>{setShowSemForm(false);setEditingSem(null)}}>{t("semesterPlanner.cancel")}</Button></div>
            </div>
          )}

          {store.semesters.length===0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center"><CalendarDays className="mx-auto mb-3 size-8 text-muted-foreground" aria-hidden /><p className="font-medium">{t("semesterPlanner.noSemesters")}</p><p className="mt-1 text-sm text-muted-foreground">{t("semesterPlanner.noSemestersHint")}</p></div>
          ) : store.semesters.map(s=>{
            const isActive=s.id===activeId
            const semStatus = s.endDate < today ? (language==="bn" ? "পূর্ববর্তী" : "Previous") : s.startDate > today ? (language==="bn" ? "আসন্ন" : "Upcoming") : (language==="bn" ? "চলমান" : "Current")
            return (
              <article key={s.id} className={`rounded-xl border bg-surface p-4 shadow-[var(--shadow-card)] ${isActive?"border-primary/50":"border-border"}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2"><h3 className="text-base font-semibold">{s.name}</h3>{isActive && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">{t("semesterPlanner.active")}</span>}<span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{semStatus}</span></div>
                    <p className="text-sm text-muted-foreground">{[s.academicYear,s.institution].filter(Boolean).join(" · ")}</p>
                    <p className="text-xs text-muted-foreground">{s.startDate} – {s.endDate}</p>
                    {s.notes && <p className="text-sm text-muted-foreground">{s.notes}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {!isActive && <Button type="button" variant="outline" size="sm" onClick={()=>setActive(s.id)}>{t("semesterPlanner.setActive")}</Button>}
                    <Button type="button" variant="outline" size="sm" onClick={()=>openSemEdit(s)}><Pencil className="size-4" aria-hidden />{t("semesterPlanner.edit")}</Button>
                    <Button type="button" variant="outline" size="sm" onClick={()=>setDeleteSemId(s.id)}><Trash2 className="size-4" aria-hidden />{t("semesterPlanner.delete")}</Button>
                  </div>
                </div>
              </article>
            )
          })}
        </section>
      )}

      {tab==="courses" && (
        <section className="space-y-4">
          {!active ? <p className="text-sm text-muted-foreground">{t("semesterPlanner.selectSemester")}</p> : (
            <>
              <div className="flex justify-end"><Button type="button" onClick={openCourseCreate}><Plus className="size-4" aria-hidden />{t("semesterPlanner.addCourse")}</Button></div>
              {showCourseForm && (
                <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{editingCourse?t("semesterPlanner.editCourse"):t("semesterPlanner.addCourse")}</h2><button type="button" className="rounded-md p-1 text-muted-foreground" onClick={()=>{setShowCourseForm(false);setEditingCourse(null)}}><X className="size-5" aria-hidden /></button></div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.courseName")} *</span><input className={control} value={courseForm.name} onChange={e=>setCourseForm({...courseForm,name:e.target.value})} /></label>
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.courseCode")}</span><input className={control} value={courseForm.code} onChange={e=>setCourseForm({...courseForm,code:e.target.value})} /></label>
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.teacher")}</span><input className={control} value={courseForm.teacher} onChange={e=>setCourseForm({...courseForm,teacher:e.target.value})} /></label>
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.credits")}</span><input className={control} value={courseForm.credits} onChange={e=>setCourseForm({...courseForm,credits:e.target.value})} /></label>
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.schedule")}</span><input className={control} value={courseForm.schedule} onChange={e=>setCourseForm({...courseForm,schedule:e.target.value})} /></label>
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.location")}</span><input className={control} value={courseForm.location} onChange={e=>setCourseForm({...courseForm,location:e.target.value})} /></label>
                    <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}><span className="font-medium">{t("semesterPlanner.notes")}</span><textarea className={`${control} min-h-16 resize-y`} value={courseForm.notes} onChange={e=>setCourseForm({...courseForm,notes:e.target.value})} /></label>
                  </div>
                  <div className="flex gap-2"><Button type="button" onClick={saveCourse}>{t("semesterPlanner.save")}</Button><Button type="button" variant="outline" onClick={()=>{setShowCourseForm(false);setEditingCourse(null)}}>{t("semesterPlanner.cancel")}</Button></div>
                </div>
              )}
              {courses.length===0 ? <p className="text-sm text-muted-foreground">{t("semesterPlanner.noCourses")}</p> : courses.map(c=>(
                <article key={c.id} className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1"><h3 className="text-base font-semibold">{c.name}{c.code?` (${c.code})`:""}</h3><p className="text-sm text-muted-foreground">{[c.teacher,c.credits?`${c.credits} cr`: "", c.schedule, c.location].filter(Boolean).join(" · ")}</p>{c.notes && <p className="text-sm text-muted-foreground">{c.notes}</p>}</div>
                    <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={()=>openCourseEdit(c)}><Pencil className="size-4" aria-hidden />{t("semesterPlanner.edit")}</Button><Button type="button" variant="outline" size="sm" onClick={()=>setDeleteCourseId(c.id)}><Trash2 className="size-4" aria-hidden />{t("semesterPlanner.delete")}</Button></div>
                  </div>
                </article>
              ))}
            </>
          )}
        </section>
      )}
      {tab==="events" && (
        <section className="space-y-4">
          {!active ? <p className="text-sm text-muted-foreground">{t("semesterPlanner.selectSemester")}</p> : (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 flex-1">
                  <label className="block space-y-1 text-sm"><span className="font-medium">{t("semesterPlanner.search")}</span><input className={control} value={search} onChange={e=>setSearch(e.target.value)} placeholder={t("semesterPlanner.search")} /></label>
                  <label className="block space-y-1 text-sm"><span className="font-medium">{t("semesterPlanner.filterCourse")}</span><select className={control} value={filterCourse} onChange={e=>setFilterCourse(e.target.value)}><option value="">{t("semesterPlanner.filterCourse")}</option>{courses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
                  <label className="block space-y-1 text-sm"><span className="font-medium">{t("semesterPlanner.filterType")}</span><select className={control} value={filterType} onChange={e=>setFilterType(e.target.value as ""|EventType)}><option value="">{t("semesterPlanner.filterType")}</option>{EVENT_TYPES.map(et=><option key={et} value={et}>{typeLabel(et)}</option>)}</select></label>
                  <label className="block space-y-1 text-sm"><span className="font-medium">{t("gradeTracker.sort")}</span><select className={control} value={sortNearest?"nearest":"latest"} onChange={e=>setSortNearest(e.target.value==="nearest")}><option value="nearest">{t("semesterPlanner.sortNearest")}</option><option value="latest">{t("semesterPlanner.sortLatest")}</option></select></label>
                </div>
                <Button type="button" onClick={openEventCreate}><Plus className="size-4" aria-hidden />{t("semesterPlanner.addEvent")}</Button>
              </div>

              {showEventForm && (
                <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{editingEvent?t("semesterPlanner.editEvent"):t("semesterPlanner.addEvent")}</h2><button type="button" className="rounded-md p-1 text-muted-foreground" onClick={()=>{setShowEventForm(false);setEditingEvent(null)}}><X className="size-5" aria-hidden /></button></div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.eventTitle")} *</span><input className={control} value={eventForm.title} onChange={e=>setEventForm({...eventForm,title:e.target.value})} /></label>
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.eventType")}</span><select className={control} value={eventForm.type} onChange={e=>setEventForm({...eventForm,type:e.target.value as EventType})}>{EVENT_TYPES.map(et=><option key={et} value={et}>{typeLabel(et)}</option>)}</select></label>
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.relatedCourse")}</span><select className={control} value={eventForm.courseId} onChange={e=>setEventForm({...eventForm,courseId:e.target.value})}><option value="">{t("semesterPlanner.filterCourse")}</option>{courses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.date")} *</span><input type="date" className={control} value={eventForm.date} onChange={e=>setEventForm({...eventForm,date:e.target.value})} /></label>
                    <label className={labelCls}><span className="font-medium">{t("semesterPlanner.startTime")}</span><input type="time" className={control} value={eventForm.startTime} onChange={e=>setEventForm({...eventForm,startTime:e.target.value})} /></label>
                    <label className={`${labelCls} sm:col-span-2 lg:col-span-3`}><span className="font-medium">{t("semesterPlanner.descriptionLabel")}</span><textarea className={`${control} min-h-16 resize-y`} value={eventForm.description} onChange={e=>setEventForm({...eventForm,description:e.target.value})} /></label>
                  </div>
                  <div className="flex gap-2"><Button type="button" onClick={saveEvent}>{t("semesterPlanner.save")}</Button><Button type="button" variant="outline" onClick={()=>{setShowEventForm(false);setEditingEvent(null)}}>{t("semesterPlanner.cancel")}</Button></div>
                </div>
              )}

              {filteredEvents.length===0 ? <p className="text-sm text-muted-foreground">{t("semesterPlanner.noEvents")}</p> : filteredEvents.map(e=>{
                const course = courses.find(c=>c.id===e.courseId)
                return (
                  <article key={e.id} className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2"><span className="inline-block size-2.5 rounded-full" style={{backgroundColor:EVENT_COLORS[e.type]}} aria-hidden /><h3 className="text-base font-semibold">{e.title}</h3><span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{typeLabel(e.type)}</span></div>
                        <p className="text-sm text-muted-foreground">{e.date}{e.startTime?` ${e.startTime}`:""}{course?` · ${course.name}`:""}</p>
                        {e.description && <p className="text-sm text-muted-foreground">{e.description}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={()=>openEventEdit(e)}><Pencil className="size-4" aria-hidden />{t("semesterPlanner.edit")}</Button><Button type="button" variant="outline" size="sm" onClick={()=>setDeleteEventId(e.id)}><Trash2 className="size-4" aria-hidden />{t("semesterPlanner.delete")}</Button></div>
                    </div>
                  </article>
                )
              })}
            </>
          )}
        </section>
      )}

      {tab==="calendar" && (
        <section className="space-y-6">
          {!active ? <p className="text-sm text-muted-foreground">{t("semesterPlanner.selectSemester")}</p> : (
            <>
              <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
                <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-semibold">{t("semesterPlanner.monthlyCalendar")}</h2>
                      <p className="text-xs text-muted-foreground">{active.startDate} – {active.endDate}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" className="rounded-md border border-border p-1.5" aria-label="Previous month" onClick={()=>{ const d=new Date(calYear,calMonth-1,1); setCalYear(d.getFullYear()); setCalMonth(d.getMonth()) }}><ChevronLeft className="size-4" aria-hidden /></button>
                      <span className="min-w-36 text-center text-sm font-medium">{monthNames[calMonth]} {n(calYear)}</span>
                      <button type="button" className="rounded-md border border-border p-1.5" aria-label="Next month" onClick={()=>{ const d=new Date(calYear,calMonth+1,1); setCalYear(d.getFullYear()); setCalMonth(d.getMonth()) }}><ChevronRight className="size-4" aria-hidden /></button>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-px rounded-lg border border-border bg-border overflow-hidden">
                    {weekDays.map((wd)=>(<div key={wd} className="bg-surface p-2 text-center text-xs font-medium text-muted-foreground">{wd}</div>))}
                    {cells.map((cell,i)=>{
                      const dayEvents = eventsByDate.get(cell.date) || []
                      const isToday = cell.date===today
                      return (
                        <div key={i} className={`min-h-20 bg-surface p-1.5 ${!cell.inMonth?"opacity-45":""} ${isToday?"ring-1 ring-inset ring-primary":""}`}>
                          <div className={`text-xs ${isToday?"font-bold text-primary":"text-muted-foreground"}`}>{n(cell.day)}</div>
                          <div className="mt-1 space-y-1">
                            {dayEvents.slice(0,2).map(ev=>(<div key={ev.id} className="truncate rounded px-1 py-0.5 text-[10px] text-white" style={{backgroundColor:EVENT_COLORS[ev.type]}} title={ev.title}>{ev.title}</div>))}
                            {dayEvents.length>2 && <div className="text-[10px] text-muted-foreground">+{n(dayEvents.length-2)}</div>}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                    {EVENT_TYPES.map(et=>(<span key={et} className="inline-flex items-center gap-1"><span className="inline-block size-2.5 rounded-full" style={{backgroundColor:EVENT_COLORS[et]}} />{typeLabel(et)}</span>))}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                  <h2 className="text-lg font-semibold">{t("semesterPlanner.upcomingEvents")}</h2>
                  {upcoming.length===0 ? <p className="mt-3 text-sm text-muted-foreground">{t("semesterPlanner.noUpcoming")}</p> : (
                    <ul className="mt-3 space-y-2">
                      {upcoming.slice(0,8).map(e=>{
                        const course=courses.find(c=>c.id===e.courseId)
                        return <li key={e.id} className="flex items-start gap-2 rounded-md border border-border bg-background p-2.5"><span className="mt-1 inline-block size-2.5 shrink-0 rounded-full" style={{backgroundColor:EVENT_COLORS[e.type]}} /><div className="min-w-0"><p className="truncate text-sm font-medium">{e.title}</p><p className="text-xs text-muted-foreground">{e.date}{e.startTime?` ${e.startTime}`:""}{course?` · ${course.name}`:""}</p></div></li>
                      })}
                    </ul>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <h2 className="text-lg font-semibold">{t("semesterPlanner.timeline")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{active.startDate} – {active.endDate}</p>
                <div className="mt-4 space-y-3">
                  {[...events].sort((a,b)=>(a.date+a.startTime).localeCompare(b.date+b.startTime)).map(e=>{
                    const course=courses.find(c=>c.id===e.courseId)
                    const isPast=e.date < today
                    return (
                      <div key={e.id} className={`flex gap-3 ${isPast?"opacity-60":""}`}>
                        <div className="flex flex-col items-center"><span className="mt-1 size-2.5 rounded-full" style={{backgroundColor:EVENT_COLORS[e.type]}} /><span className="mt-1 w-px flex-1 bg-border" /></div>
                        <div className="pb-3"><p className="text-sm font-medium">{e.title} <span className="font-normal text-muted-foreground">· {typeLabel(e.type)}</span></p><p className="text-xs text-muted-foreground">{e.date}{e.startTime?` ${e.startTime}`:""}{course?` · ${course.name}`:""}</p></div>
                      </div>
                    )
                  })}
                  {events.length===0 && <p className="text-sm text-muted-foreground">{t("semesterPlanner.noEvents")}</p>}
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {deleteSemId && <ConfirmDialog title={t("semesterPlanner.confirmDeleteSemester")} desc={t("semesterPlanner.confirmDeleteSemesterDesc")} cancel={t("semesterPlanner.cancel")} confirm={t("semesterPlanner.delete")} onCancel={()=>setDeleteSemId(null)} onConfirm={deleteSemester} />}
      {deleteCourseId && <ConfirmDialog title={t("semesterPlanner.confirmDelete")} desc={t("semesterPlanner.confirmDeleteDesc")} cancel={t("semesterPlanner.cancel")} confirm={t("semesterPlanner.delete")} onCancel={()=>setDeleteCourseId(null)} onConfirm={deleteCourse} />}
      {deleteEventId && <ConfirmDialog title={t("semesterPlanner.confirmDelete")} desc={t("semesterPlanner.confirmDeleteDesc")} cancel={t("semesterPlanner.cancel")} confirm={t("semesterPlanner.delete")} onCancel={()=>setDeleteEventId(null)} onConfirm={deleteEvent} />}
    </main>
  )
}

function ConfirmDialog({ title, desc, cancel, confirm, onCancel, onConfirm }: { title:string; desc:string; cancel:string; confirm:string; onCancel:()=>void; onConfirm:()=>void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-lg">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>{cancel}</Button>
          <Button type="button" onClick={onConfirm}>{confirm}</Button>
        </div>
      </div>
    </div>
  )
}

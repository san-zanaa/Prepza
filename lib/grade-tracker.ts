export type ExamType = "class_test" | "quiz" | "assignment" | "midterm" | "final" | "model_test" | "other"

export type GradeResult = {
  id: string
  examName: string
  subject: string
  examType: ExamType
  obtained: number
  total: number
  date: string // YYYY-MM-DD
  manualGrade: string
  notes: string
  createdAt: string
  updatedAt: string
}

export type GradeInput = Omit<GradeResult, "id" | "createdAt" | "updatedAt">

export type GradeScaleRow = { letter: string; minPercent: number }
export type GradeScaleConfig = { enabled: boolean; rows: GradeScaleRow[] }

const KEY = "prepza.grade-tracker.v1"
const SCALE_KEY = "prepza.grade-tracker.scale.v1"

export const DEFAULT_SCALE: GradeScaleRow[] = [
  { letter: "A+", minPercent: 80 },
  { letter: "A", minPercent: 70 },
  { letter: "A-", minPercent: 60 },
  { letter: "B", minPercent: 50 },
  { letter: "C", minPercent: 40 },
  { letter: "D", minPercent: 33 },
  { letter: "F", minPercent: 0 },
]

export function loadResults(): GradeResult[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isResult) as GradeResult[]
  } catch { return [] }
}
export function saveResults(items: GradeResult[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(KEY, JSON.stringify(items))
}

export function loadScale(): GradeScaleConfig {
  if (typeof window === "undefined") return { enabled: false, rows: DEFAULT_SCALE }
  try {
    const raw = window.localStorage.getItem(SCALE_KEY)
    if (!raw) return { enabled: false, rows: DEFAULT_SCALE }
    const parsed = JSON.parse(raw) as GradeScaleConfig
    if (!parsed || typeof parsed !== "object") return { enabled: false, rows: DEFAULT_SCALE }
    const rows = Array.isArray(parsed.rows) ? parsed.rows.filter((r: unknown) => { const o=r as Record<string,unknown>; return !!o && typeof o.letter === "string" && Number.isFinite(Number(o.minPercent)) }).map((r: unknown) => { const o=r as Record<string,unknown>; return { letter: String(o.letter), minPercent: Number(o.minPercent) } }) : DEFAULT_SCALE
    return { enabled: Boolean(parsed.enabled), rows: rows.length ? rows : DEFAULT_SCALE }
  } catch { return { enabled: false, rows: DEFAULT_SCALE } }
}
export function saveScale(config: GradeScaleConfig) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(SCALE_KEY, JSON.stringify(config))
}

function isResult(v: unknown): v is GradeResult {
  if (!v || typeof v !== "object") return false
  const o = v as Record<string, unknown>
  return typeof o.id === "string" && typeof o.examName === "string" && typeof o.subject === "string"
}

export function makeId() { return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}` }

export function percentage(obtained: number, total: number): number {
  if (!Number.isFinite(obtained) || !Number.isFinite(total) || total <= 0) return 0
  return (obtained / total) * 100
}
export function pctText(obtained: number, total: number): string {
  const p = percentage(obtained, total)
  return `${Math.round(p * 10) / 10}%`
}

export function validateMarks(obtained: number, total: number): boolean {
  return Number.isFinite(obtained) && Number.isFinite(total) && total > 0 && obtained >= 0 && obtained <= total
}

export function calcLetter(pct: number, rows: GradeScaleRow[]): string | null {
  const sorted = [...rows].sort((a,b) => b.minPercent - a.minPercent)
  for (const row of sorted) {
    if (pct >= row.minPercent) return row.letter || null
  }
  return null
}

export function overallStats(results: GradeResult[]) {
  if (results.length === 0) return { total: 0, avg: 0, highest: 0, lowest: 0, subjects: 0 }
  const pcts = results.map(r => percentage(r.obtained, r.total))
  const avg = pcts.reduce((s,v)=>s+v,0) / pcts.length
  const highest = Math.max(...pcts)
  const lowest = Math.min(...pcts)
  const subjects = new Set(results.map(r => r.subject.trim().toLowerCase()).filter(Boolean)).size
  return { total: results.length, avg, highest, lowest, subjects }
}

export function subjectStats(results: GradeResult[]) {
  const map = new Map<string, GradeResult[]>()
  for (const r of results) {
    const key = r.subject.trim()
    if (!key) continue
    const arr = map.get(key) ?? []
    arr.push(r)
    map.set(key, arr)
  }
  return [...map.entries()].map(([subject, items]) => {
    const pcts = items.map(r => percentage(r.obtained, r.total))
    const avg = pcts.reduce((s,v)=>s+v,0)/pcts.length
    const highest = Math.max(...pcts)
    const lowest = Math.min(...pcts)
    const sorted = [...items].sort((a,b)=> (a.date||'').localeCompare(b.date||'') || a.createdAt.localeCompare(b.createdAt))
    return { subject, count: items.length, avg, highest, lowest, items: sorted }
  }).sort((a,b)=>b.avg-a.avg || a.subject.localeCompare(b.subject))
}

export function trendPoints(results: GradeResult[]) {
  return [...results]
    .sort((a,b)=> (a.date||'').localeCompare(b.date||'') || a.createdAt.localeCompare(b.createdAt))
    .map((r, i) => ({ label: r.examName || `#${i+1}`, subject: r.subject, date: r.date, pct: percentage(r.obtained, r.total) }))
}

export function improvementInfo(results: GradeResult[]) {
  const sorted = [...results].sort((a,b)=> (a.date||'').localeCompare(b.date||'') || a.createdAt.localeCompare(b.createdAt))
  if (sorted.length < 2) return null
  const mid = Math.floor(sorted.length / 2)
  const prev = sorted.slice(0, mid)
  const recent = sorted.slice(mid)
  const avg = (arr: GradeResult[]) => arr.reduce((s,r)=>s+percentage(r.obtained,r.total),0)/arr.length
  const prevAvg = avg(prev)
  const recentAvg = avg(recent)
  const delta = recentAvg - prevAvg
  return { prevAvg, recentAvg, delta }
}

export function sortResults(items: GradeResult[], sort: "newest"|"oldest"|"highest"|"lowest"): GradeResult[] {
  const copy = [...items]
  copy.sort((a,b) => {
    if (sort === "newest") return (b.date||'').localeCompare(a.date||'') || b.createdAt.localeCompare(a.createdAt)
    if (sort === "oldest") return (a.date||'').localeCompare(b.date||'') || a.createdAt.localeCompare(b.createdAt)
    const pa = percentage(a.obtained,a.total); const pb = percentage(b.obtained,b.total)
    if (sort === "highest") return pb-pa
    return pa-pb
  })
  return copy
}

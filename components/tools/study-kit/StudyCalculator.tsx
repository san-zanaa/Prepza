"use client"
import { useRef, useState, useSyncExternalStore } from "react"
import { GraduationCap } from "lucide-react"
import { CalcShell, SegmentedControl } from "@/components/tools/calc-kit/CalcShell"
import { InputCard } from "@/components/tools/calc-kit/InputCard"
import { ResultCard } from "@/components/tools/calc-kit/ResultCard"
import { StepsPanel } from "@/components/tools/calc-kit/StepsPanel"
import { localizeDecimal } from "@/components/tools/calc-kit/format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import { localizeNumber } from "@/data/translations"
import { gradeScales, type GradeScale } from "@/lib/grade-scales"
import { calculateGpa } from "@/lib/gpa-calculator"
import { calculateCgpa } from "@/lib/cgpa-calculator"
import type { GradeRow } from "@/lib/grade-calculation"

const blank = () => ({ name: "", credits: "", grade: "" })
type Saved = { rows: GradeRow[]; scale: string; manual: boolean; simple: boolean }
function read(key: string, count: number): Saved {
  const fallback = { rows: Array.from({ length: count }, blank), scale: key === "gpa" ? "bd" : "4", manual: false, simple: false }
  try {
    const data = JSON.parse(localStorage.getItem(`prepza.${key}Calc`) ?? "null")
    if (!data || !Array.isArray(data.rows) || data.rows.length < 1 || data.rows.length > (key === "gpa" ? 30 : 20) || !data.rows.every((r: GradeRow) => ["name", "credits", "grade"].every(k => typeof r[k as keyof GradeRow] === "string"))) return fallback
    return { rows: data.rows, scale: (key === "gpa" ? ["bd", "us", "plain"] : ["4", "5", "10"]).includes(data.scale) ? data.scale : fallback.scale, manual: data.manual === true, simple: data.simple === true }
  } catch { return fallback }
}
export function StudyCalculator({ kind }: { kind: "gpa" | "cgpa" }) {
  const { t, language } = useTranslations()
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false)
  const [stored, setData] = useState<Saved | null>(null)
  const data = stored ?? (ready ? read(kind, kind === "gpa" ? 5 : 4) : null)
  const list = useRef<HTMLDivElement>(null)
  function update(next: Saved) { setData(next); try { localStorage.setItem(`prepza.${kind}Calc`, JSON.stringify(next)) } catch {} }
  if (!data) return null
  const { rows, scale, manual, simple } = data
  const result = kind === "gpa" ? calculateGpa(rows, scale as GradeScale, manual) : calculateCgpa(rows, Number(scale), simple)
  const local = (value: string) => localizeDecimal(value, language)
  const name = (index: number) => `${t(kind === "gpa" ? "grades.course" : "grades.semester")} ${localizeNumber(index + 1, language)}`
  const change = (index: number, field: keyof GradeRow, value: string) => update({ ...data, rows: rows.map((row, i) => i === index ? { ...row, [field]: value } : row) })
  const examples = kind === "gpa" ? [{ name: "", credits: "3", grade: "A+" }, { name: "", credits: "3", grade: "A" }] : [{ name: "", credits: "15", grade: "3.5" }, { name: "", credits: "18", grade: "3.8" }]
  const scaleOptions = kind === "gpa" ? [["bd","Bangladesh University (4.00)"],["us","US 4.0 (+/-)"],["plain","US 4.0 (plain)"]] : [["4","4.00"],["5","5.00"],["10","10.00"]]
  const valid = result && result.counted > 0 && !Object.keys(result.errors).length
  return <CalcShell icon={GraduationCap} title={getTool("gpa-calculator").name[language]} description={getTool("gpa-calculator").description[language]}
    input={<InputCard onExample={() => update({ ...data, rows: examples, scale: kind === "gpa" ? "bd" : "4", manual: false, simple: false })} onReset={() => { try { localStorage.removeItem(`prepza.${kind}Calc`) } catch {} setData({ rows: Array.from({length: kind === "gpa" ? 5 : 4}, blank), scale: kind === "gpa" ? "bd" : "4", manual: false, simple: false }) }}>
      <label className="block text-sm font-medium">{t("grades.scale")} <select value={scale} onChange={e => update({ ...data, scale: e.target.value, rows: kind === "gpa" ? rows.map(r => ({ ...r, grade: "" })) : rows })} className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-2">{scaleOptions.map(([id,label]) => <option key={id} value={id}>{label}</option>)}</select></label>
      {kind === "gpa" ? <label className="flex gap-2 text-sm"><input type="checkbox" checked={manual} onChange={e => update({ ...data, manual: e.target.checked, rows: rows.map(r => ({ ...r, grade: "" })) })} />{t("grades.manual")}</label> : <SegmentedControl label={t("grades.mode")} value={simple ? "simple" : "weighted"} onChange={v => update({ ...data, simple: v === "simple" })} options={[{id:"weighted",label:t("grades.weighted")},{id:"simple",label:t("grades.simple")}]} />}
      <div ref={list} className="space-y-2">{rows.map((row,index) => <div key={index} className="grid gap-2 rounded-lg border border-border p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <Input aria-label={name(index)} placeholder={name(index)} value={row.name} onChange={e => change(index,"name",e.target.value)} />
        {!(kind === "cgpa" && simple) && <Input aria-label={`${name(index)} ${t("grades.credits")}`} placeholder={t("grades.credits")} inputMode="decimal" value={row.credits} onChange={e => change(index,"credits",e.target.value)} />}
        {kind === "gpa" && !manual ? <select aria-label={`${name(index)} ${t("grades.grade")}`} className="h-11 rounded-lg border border-border bg-background px-2" value={row.grade} onChange={e => change(index,"grade",e.target.value)}><option value="">—</option>{Object.keys(gradeScales[scale as GradeScale]).map(g => <option key={g}>{g}</option>)}</select> : <Input aria-label={`${name(index)} ${t("grades.points")}`} placeholder={t("grades.points")} inputMode="decimal" value={row.grade} onChange={e => change(index,"grade",e.target.value)} />}
        <Button type="button" variant="outline" aria-label={`${t("grades.remove")} ${name(index)}`} disabled={rows.length === 1} onClick={() => update({ ...data, rows: rows.filter((_, i) => i !== index) })}>{t("grades.remove")}</Button>
        {result?.errors[index] && <p role="alert" className="text-sm text-destructive sm:col-span-full">{t(result.errors[index] === "grade" ? "grades.gradeError" : result.errors[index] === "credits" ? "grades.creditError" : "grades.invalid")}</p>}
      </div>)}</div>
      <Button type="button" variant="outline" disabled={rows.length >= (kind === "gpa" ? 30 : 20)} onClick={() => { update({ ...data, rows: [...rows, blank()] }); requestAnimationFrame(() => list.current?.lastElementChild?.querySelector("input")?.focus()) }}>{t("grades.add")}</Button>
      {kind === "gpa" && <details><summary className="cursor-pointer">{t("grades.scale")}</summary><table><tbody>{Object.entries(gradeScales[scale as GradeScale]).map(([g,p]) => <tr key={g}><th className="pe-4">{g}</th><td>{local(p)}</td></tr>)}</tbody></table><p className="text-sm text-muted-foreground">{t("grades.scaleNote")}</p></details>}
    </InputCard>}
    result={<div className="space-y-4"><ResultCard label={kind.toUpperCase()} primary={valid ? local(result.value) : ""} plainText={valid ? `${kind.toUpperCase()}: ${local(result.value)}` : ""} empty={!valid} error={result && Object.keys(result.errors).length ? t("grades.invalid") : undefined} emptyMessage={t("calc.empty")} chips={valid ? [{id:"count",text:`${t("grades.count")}: ${localizeNumber(result.counted,language)}`}, ...(!simple ? [{id:"credits",text:`${t("grades.credits")}: ${local(result.credits)}`}] : []), ...(kind === "gpa" ? [{id:"points",text:`${t("grades.totalPoints")}: ${local(result.points)}`}] : [])] : []} />
      {result && result.ignored > 0 && <p className="text-sm text-muted-foreground">{t("grades.ignored")}: {localizeNumber(result.ignored,language)}</p>}
      {valid && <><StepsPanel steps={rows.filter(row => row.grade && (simple || row.credits)).map((row,index) => ({id:String(index),formula:`${row.name || name(index)}: ${local(row.grade)} × ${local(simple ? "1" : row.credits)}` })).concat([{id:"sum",formula:`${local(result.points)} ÷ ${local(result.credits)} = ${local(result.precise)}`}])} />{kind === "cgpa" && <p className="text-sm text-muted-foreground">{t("grades.cgpaNote")}</p>}</>}
    </div>} />
}


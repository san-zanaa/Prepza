"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { usePreferences } from "@/contexts/PreferencesContext"
import { authClient } from "@/lib/auth-client"
import { listTypingHistory, type TypingResult } from "@/lib/typing-history"
import { Metrics } from "./shared"

const copy = {
  en: { title: "Typing History", login: "Sign in to view your typing history.", signIn: "Sign in", loading: "Loading history…", error: "Typing history is unavailable. Please try again later.", empty: "No saved results yet.", filter: "Filter", sort: "Sort", all: "All tests", practice: "Practice", minute: "minutes", newest: "Newest", oldest: "Oldest", bestWpm: "Highest WPM", bestAccuracy: "Highest accuracy", total: "Completed tests", best: "Best WPM", average: "Average WPM", bestAcc: "Best accuracy", avgAcc: "Average accuracy", progress: "Recent performance", chartEmpty: "Save at least two results to see your progress.", wpm: "WPM", accuracy: "Accuracy" },
  bn: { title: "টাইপিং ইতিহাস", login: "টাইপিং ইতিহাস দেখতে সাইন ইন করুন।", signIn: "সাইন ইন", loading: "ইতিহাস লোড হচ্ছে…", error: "টাইপিং ইতিহাস পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।", empty: "এখনও কোনো ফল সংরক্ষিত নেই।", filter: "ফিল্টার", sort: "সাজান", all: "সব পরীক্ষা", practice: "অনুশীলন", minute: "মিনিট", newest: "সর্বশেষ", oldest: "পুরোনো", bestWpm: "সর্বোচ্চ WPM", bestAccuracy: "সর্বোচ্চ নির্ভুলতা", total: "সমাপ্ত পরীক্ষা", best: "সেরা WPM", average: "গড় WPM", bestAcc: "সেরা নির্ভুলতা", avgAcc: "গড় নির্ভুলতা", progress: "সাম্প্রতিক অগ্রগতি", chartEmpty: "অগ্রগতি দেখতে অন্তত দুটি ফল সংরক্ষণ করুন।", wpm: "WPM", accuracy: "নির্ভুলতা" },
}

export function TypingHistory() {
  const { language } = usePreferences()
  const { data: session, isPending } = authClient.useSession()
  const t = copy[language]
  const [data, setData] = useState<TypingResult[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [filter, setFilter] = useState("all")
  const [sort, setSort] = useState("newest")

  useEffect(() => {
    if (!session?.user) return
    let active = true
    void listTypingHistory().then((result) => {
      if (!active) return
      if (result.success && Array.isArray(result.data.items)) setData(result.data.items)
      else setFailed(true)
    })
    return () => { active = false }
  }, [session?.user])

  const items = (data ?? []).filter((item) => filter === "all" || (filter === "practice" ? item.mode === "practice" : item.mode === "timed" && item.duration === Number(filter)))
    .sort((a, b) => sort === "oldest" ? Date.parse(a.createdAt) - Date.parse(b.createdAt) : sort === "wpm" ? b.wpm - a.wpm : sort === "accuracy" ? b.accuracy - a.accuracy : Date.parse(b.createdAt) - Date.parse(a.createdAt))
  const values = data ?? []
  const average = (key: "wpm" | "accuracy") => values.length ? values.reduce((sum, result) => sum + result[key], 0) / values.length : 0
  const best = (key: "wpm" | "accuracy") => values.length ? Math.max(...values.map((result) => result[key])) : 0
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en", { maximumFractionDigits: 1 })
  const recent = [...values].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)).slice(-10)

  return <Card className="space-y-4 p-4 sm:p-6">
    <h2 className="text-xl font-semibold">{t.title}</h2>
    {isPending ? <p role="status">{t.loading}</p> : !session?.user ? <p>{t.login} <Link href="/sign-in?next=%2Ftyping-speed-test" className="text-brand underline">{t.signIn}</Link></p> : failed ? <p role="alert">{t.error}</p> : !data ? <p role="status">{t.loading}</p> : !data.length ? <p>{t.empty}</p> : <>
      <Metrics items={[
        { label: t.total, value: format.format(values.length) }, { label: t.best, value: format.format(best("wpm")) },
        { label: t.average, value: format.format(average("wpm")) }, { label: t.bestAcc, value: format.format(best("accuracy")) + "%" },
        { label: t.avgAcc, value: format.format(average("accuracy")) + "%" },
      ]} />
      <section className="space-y-2"><h3 className="font-semibold">{t.progress}</h3>
        {recent.length < 2 ? <p className="text-sm text-muted-foreground">{t.chartEmpty}</p> : <div className="space-y-3">
          {(["wpm", "accuracy"] as const).map((metric) => {
            const maximum = metric === "accuracy" ? 100 : Math.max(1, ...recent.map((item) => item.wpm))
            return <div key={metric} className="space-y-1">
              <h4 className="text-sm font-medium">{t[metric]}</h4>
              <div className="flex h-28 items-end gap-2 rounded-lg border border-border p-2">
                {recent.map((item) => <div key={item.id} className="flex h-full min-w-0 flex-1 items-end" title={`${new Date(item.createdAt).toLocaleDateString()} · ${format.format(item[metric])}`}>
                  <div className="w-full rounded-t bg-primary" style={{ height: `${Math.max(1, item[metric] / maximum * 100)}%` }} />
                </div>)}
              </div>
            </div>
          })}
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th>{t.newest}</th><th>{t.wpm}</th><th>{t.accuracy}</th></tr></thead><tbody>{recent.map((item) => <tr key={item.id}><td>{new Date(item.createdAt).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}</td><td>{format.format(item.wpm)}</td><td>{format.format(item.accuracy)}%</td></tr>)}</tbody></table></div>
        </div>}
      </section>
      <div className="flex flex-wrap gap-3">
        <label className="grid gap-1 text-sm">{t.filter}<select className="min-h-11 rounded-lg border border-border bg-background px-3" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">{t.all}</option>{[1, 3, 5].map((value) => <option key={value} value={value * 60_000}>{format.format(value)} {t.minute}</option>)}<option value="practice">{t.practice}</option></select></label>
        <label className="grid gap-1 text-sm">{t.sort}<select className="min-h-11 rounded-lg border border-border bg-background px-3" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">{t.newest}</option><option value="oldest">{t.oldest}</option><option value="wpm">{t.bestWpm}</option><option value="accuracy">{t.bestAccuracy}</option></select></label>
      </div>
      {!items.length ? <p>{t.empty}</p> : <ul className="space-y-2">{items.map((item) => <li key={item.id} className="rounded-lg border border-border p-3 text-sm">{new Date(item.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")} · {format.format(item.wpm)} {t.wpm} · {format.format(item.accuracy)}%</li>)}</ul>}
    </>}
  </Card>
}

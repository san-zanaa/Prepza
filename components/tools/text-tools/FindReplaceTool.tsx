"use client"

import { useMemo, useState } from "react"
import { ChevronDown, ChevronUp, Replace, Undo2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { findMatches, replaceMatches } from "@/lib/text-tools"
import { ActionRow, ClearButton, CopyButton, TextArea, TextToolShell, ToolCard, useTextToolsText } from "./shared"

export function FindReplaceTool() {
  const { t, number } = useTextToolsText()
  const [text, setText] = useState("")
  const [query, setQuery] = useState("")
  const [replacement, setReplacement] = useState("")
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [wholeWord, setWholeWord] = useState(false)
  const [current, setCurrent] = useState(0)
  const [lastUndo, setLastUndo] = useState<string | null>(null)

  const matches = useMemo(() => findMatches(text, query, { caseSensitive, wholeWord }), [text, query, caseSensitive, wholeWord])
  const safeCurrent = matches.length === 0 ? 0 : Math.min(current, matches.length - 1)

  function go(dir: 1 | -1) {
    if (matches.length === 0) return
    setCurrent((prev) => {
      const base = matches.length === 0 ? 0 : Math.min(prev, matches.length - 1)
      return (base + dir + matches.length) % matches.length
    })
  }

  function doReplaceOne() {
    if (!query || matches.length === 0) return
    const before = text
    const res = replaceMatches(text, query, replacement, { caseSensitive, wholeWord, replaceAll: false, currentIndex: safeCurrent })
    setLastUndo(before)
    setText(res.result)
    setCurrent((c) => Math.min(c, Math.max(0, res.matches.length - 1)))
  }

  function doReplaceAll() {
    if (!query || matches.length === 0) return
    const before = text
    const res = replaceMatches(text, query, replacement, { caseSensitive, wholeWord, replaceAll: true })
    setLastUndo(before)
    setText(res.result)
    setCurrent(0)
  }

  function undo() {
    if (lastUndo === null) return
    setText(lastUndo)
    setLastUndo(null)
  }

  const parts = useMemo(() => {
    if (!query || matches.length === 0) return null
    const out: { text: string; mark: boolean; active: boolean }[] = []
    let last = 0
    matches.forEach((m, i) => {
      if (m.start > last) out.push({ text: text.slice(last, m.start), mark: false, active: false })
      out.push({ text: text.slice(m.start, m.end), mark: true, active: i === safeCurrent })
      last = m.end
    })
    if (last < text.length) out.push({ text: text.slice(last), mark: false, active: false })
    return out
  }, [text, query, matches, safeCurrent])

  return (
    <TextToolShell title={t("findReplace.title")} description={t("findReplace.description")}>
      <ToolCard>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-foreground">{t("findReplace.find")}</span>
            <Input value={query} onChange={(e) => { setQuery(e.target.value); setCurrent(0) }} className="min-h-10" placeholder={t("findReplace.find")} />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-foreground">{t("findReplace.replace")}</span>
            <Input value={replacement} onChange={(e) => setReplacement(e.target.value)} className="min-h-10" placeholder={t("findReplace.replace")} />
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <label className="flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <input type="checkbox" checked={caseSensitive} onChange={(e) => { setCaseSensitive(e.target.checked); setCurrent(0) }} className="size-4 accent-[var(--primary)]" />
            <span>{t("findReplace.caseSensitive")}</span>
          </label>
          <label className="flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <input type="checkbox" checked={wholeWord} onChange={(e) => { setWholeWord(e.target.checked); setCurrent(0) }} className="size-4 accent-[var(--primary)]" />
            <span>{t("findReplace.wholeWord")}</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{t("findReplace.matches")}: <span className="font-semibold text-foreground tabular-nums">{number(matches.length)}</span></span>
          {matches.length > 0 && <span>{t("findReplace.current")}: <span className="font-semibold text-foreground tabular-nums">{number(safeCurrent + 1)}</span></span>}
          {query && matches.length === 0 && <span role="status" className="text-destructive">{t("findReplace.noMatch")}</span>}
        </div>

        <ActionRow>
          <Button type="button" variant="outline" className="min-h-10" onClick={() => go(-1)} disabled={matches.length === 0}><ChevronUp aria-hidden className="size-4" />{t("findReplace.findPrev")}</Button>
          <Button type="button" variant="outline" className="min-h-10" onClick={() => go(1)} disabled={matches.length === 0}><ChevronDown aria-hidden className="size-4" />{t("findReplace.findNext")}</Button>
          <Button type="button" variant="outline" className="min-h-10" onClick={doReplaceOne} disabled={matches.length === 0}><Replace aria-hidden className="size-4" />{t("findReplace.replaceOne")}</Button>
          <Button type="button" className="min-h-10" onClick={doReplaceAll} disabled={matches.length === 0}>{t("findReplace.replaceAll")}</Button>
          <Button type="button" variant="ghost" className="min-h-10" onClick={undo} disabled={lastUndo === null}><Undo2 aria-hidden className="size-4" />{t("textTools.undo")}</Button>
        </ActionRow>

        <TextArea id="findreplace-input" label={t("textTools.input")} value={text} onChange={(v) => { setText(v); setCurrent(0) }} placeholder={t("textTools.empty")} rows={10} />

        <ActionRow>
          <CopyButton text={text} label={t("textTools.copy")} copiedLabel={t("textTools.copied")} />
          <ClearButton onClick={() => { setText(""); setQuery(""); setReplacement(""); setCurrent(0); setLastUndo(null) }} label={t("textTools.clear")} disabled={!text && !query && !replacement} />
        </ActionRow>
      </ToolCard>

      {parts && (
        <ToolCard>
          <h2 className="text-sm font-semibold text-foreground">{t("textTools.result")}</h2>
          <div className="rounded-xl border border-border bg-background p-4 text-sm leading-relaxed whitespace-pre-wrap break-words sm:text-base">
            {parts.map((p, i) => p.mark ? (
              <mark key={i} className={p.active ? "rounded-sm bg-primary/25 text-foreground ring-1 ring-primary/50" : "rounded-sm bg-primary/12 text-foreground"}>{p.text}</mark>
            ) : <span key={i}>{p.text}</span>)}
          </div>
        </ToolCard>
      )}
    </TextToolShell>
  )
}

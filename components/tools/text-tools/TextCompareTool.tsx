"use client"

import { useMemo, useState } from "react"
import { ArrowLeftRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { compareText } from "@/lib/text-tools"
import { ActionRow, ClearButton, CopyButton, StatGrid, TextArea, TextToolShell, ToolCard, useTextToolsText } from "./shared"

export function TextCompareTool() {
  const { t, number } = useTextToolsText()
  const [original, setOriginal] = useState("")
  const [modified, setModified] = useState("")
  const [compared, setCompared] = useState<{ original: string; modified: string } | null>(null)

  const diff = useMemo(() => {
    if (!compared) return null
    return compareText(compared.original, compared.modified)
  }, [compared])

  const hasInput = original.length > 0 || modified.length > 0
  const comparisonText = diff
    ? diff.parts.map((p) => (p.type === "added" ? `[+${p.value}]` : p.type === "removed" ? `[-${p.value}]` : p.value)).join("")
    : ""

  return (
    <TextToolShell title={t("compare.title")} description={t("compare.description")}>
      <ToolCard>
        <div className="grid gap-4 lg:grid-cols-2">
          <TextArea id="compare-original" label={t("textTools.original")} value={original} onChange={(v) => { setOriginal(v); setCompared(null) }} placeholder={t("textTools.empty")} rows={10} />
          <TextArea id="compare-modified" label={t("textTools.modified")} value={modified} onChange={(v) => { setModified(v); setCompared(null) }} placeholder={t("textTools.empty")} rows={10} />
        </div>
        <ActionRow>
          <Button type="button" className="min-h-10" onClick={() => setCompared({ original, modified })}>
            {t("compare.compare")}
          </Button>
          <Button type="button" variant="outline" className="min-h-10" disabled={!hasInput} onClick={() => { setOriginal(modified); setModified(original); setCompared(null) }}>
            <ArrowLeftRight aria-hidden className="size-4" />
            {t("compare.swap")}
          </Button>
          <ClearButton onClick={() => { setOriginal(""); setModified(""); setCompared(null) }} label={t("textTools.clear")} disabled={!hasInput && !compared} />
        </ActionRow>
      </ToolCard>

      <ToolCard>
        <h2 className="text-sm font-semibold text-foreground">{t("textTools.result")}</h2>
        {!diff ? (
          <p className="text-sm text-muted-foreground">{t("compare.emptyHint")}</p>
        ) : diff.parts.length === 0 || (diff.addedWords === 0 && diff.removedWords === 0 && diff.addedChars === 0 && diff.removedChars === 0) ? (
          <p className="text-sm text-muted-foreground">{t("compare.noDiff")}</p>
        ) : (
          <div className="rounded-xl border border-border bg-background p-4 text-sm leading-relaxed whitespace-pre-wrap break-words sm:text-base" aria-label={t("textTools.result")}>
            {diff.parts.map((part, i) => {
              if (part.type === "added") {
                return <mark key={i} className="rounded-sm bg-positive/15 px-0.5 text-positive">{part.value}</mark>
              }
              if (part.type === "removed") {
                return <del key={i} className="rounded-sm bg-destructive/12 px-0.5 text-destructive">{part.value}</del>
              }
              return <span key={i}>{part.value}</span>
            })}
          </div>
        )}
        {diff && (
          <>
            <StatGrid items={[
              { label: t("compare.addedWords"), value: number(diff.addedWords) },
              { label: t("compare.removedWords"), value: number(diff.removedWords) },
              { label: t("compare.addedChars"), value: number(diff.addedChars) },
              { label: t("compare.removedChars"), value: number(diff.removedChars) },
            ]} />
            <ActionRow>
              <CopyButton text={comparisonText} label={t("textTools.copy")} copiedLabel={t("textTools.copied")} />
            </ActionRow>
          </>
        )}
      </ToolCard>
    </TextToolShell>
  )
}

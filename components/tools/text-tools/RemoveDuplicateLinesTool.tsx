"use client"

import { useMemo, useState } from "react"
import { removeDuplicateLines } from "@/lib/text-tools"
import { ActionRow, ClearButton, CopyButton, StatGrid, TextArea, TextToolShell, ToolCard, useTextToolsText } from "./shared"
import { Button } from "@/components/ui/button"

export function RemoveDuplicateLinesTool() {
  const { t, number } = useTextToolsText()
  const [text, setText] = useState("")
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [trimForCompare, setTrimForCompare] = useState(true)
  const [keep, setKeep] = useState<"first" | "last">("first")
  const out = useMemo(() => removeDuplicateLines(text, { caseSensitive, trimForCompare, keep }), [text, caseSensitive, trimForCompare, keep])

  return (
    <TextToolShell title={t("dedupe.title")} description={t("dedupe.description")}>
      <ToolCard>
        <TextArea id="dedupe-input" label={t("textTools.input")} value={text} onChange={setText} placeholder={t("textTools.empty")} rows={10} />
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="size-4 accent-[var(--primary)]" />
            <span>{t("dedupe.caseSensitive")}</span>
          </label>
          <label className="flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <input type="checkbox" checked={trimForCompare} onChange={(e) => setTrimForCompare(e.target.checked)} className="size-4 accent-[var(--primary)]" />
            <span>{t("dedupe.trimCompare")}</span>
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant={keep === "first" ? "default" : "outline"} className="min-h-10" onClick={() => setKeep("first")}>{t("dedupe.keepFirst")}</Button>
          <Button type="button" variant={keep === "last" ? "default" : "outline"} className="min-h-10" onClick={() => setKeep("last")}>{t("dedupe.keepLast")}</Button>
        </div>
        <ActionRow>
          <Button type="button" variant="outline" className="min-h-10" disabled={!text} onClick={() => setText(out.result)}>{t("textTools.replaceOriginal")}</Button>
          <CopyButton text={out.result} label={t("textTools.copy")} copiedLabel={t("textTools.copied")} />
          <ClearButton onClick={() => setText("")} label={t("textTools.clear")} disabled={!text} />
        </ActionRow>
      </ToolCard>
      <ToolCard>
        <TextArea id="dedupe-output" label={t("textTools.output")} value={out.result} readOnly rows={10} placeholder={t("textTools.empty")} />
        <StatGrid items={[
          { label: t("dedupe.originalLines"), value: number(out.originalCount) },
          { label: t("dedupe.uniqueLines"), value: number(out.uniqueCount) },
          { label: t("dedupe.removedLines"), value: number(out.removedCount) },
        ]} />
      </ToolCard>
    </TextToolShell>
  )
}

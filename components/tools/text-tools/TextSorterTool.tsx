"use client"

import { useMemo, useState } from "react"
import { sortLines, type SortMode } from "@/lib/text-tools"
import { ActionRow, ClearButton, CopyButton, TextArea, TextToolShell, ToolCard, useTextToolsText } from "./shared"
import { Button } from "@/components/ui/button"

const modes: { mode: SortMode; key: "sorter.az" | "sorter.za" | "sorter.numeric" | "sorter.lengthAsc" | "sorter.lengthDesc" | "sorter.reverse" }[] = [
  { mode: "az", key: "sorter.az" },
  { mode: "za", key: "sorter.za" },
  { mode: "numeric", key: "sorter.numeric" },
  { mode: "length-asc", key: "sorter.lengthAsc" },
  { mode: "length-desc", key: "sorter.lengthDesc" },
  { mode: "reverse", key: "sorter.reverse" },
]

export function TextSorterTool() {
  const { t } = useTextToolsText()
  const [text, setText] = useState("")
  const [mode, setMode] = useState<SortMode>("az")
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [removeDuplicates, setRemoveDuplicates] = useState(false)
  const result = useMemo(() => sortLines(text, { mode, caseSensitive, removeDuplicates }), [text, mode, caseSensitive, removeDuplicates])

  return (
    <TextToolShell title={t("sorter.title")} description={t("sorter.description")}>
      <ToolCard>
        <TextArea id="sort-input" label={t("textTools.input")} value={text} onChange={setText} placeholder={t("textTools.empty")} rows={10} />
        <div className="flex flex-wrap gap-2">
          {modes.map((item) => (
            <Button key={item.mode} type="button" variant={mode === item.mode ? "default" : "outline"} className="min-h-10" onClick={() => setMode(item.mode)}>
              {t(item.key)}
            </Button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="size-4 accent-[var(--primary)]" />
            <span>{t("sorter.caseSensitive")}</span>
          </label>
          <label className="flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <input type="checkbox" checked={removeDuplicates} onChange={(e) => setRemoveDuplicates(e.target.checked)} className="size-4 accent-[var(--primary)]" />
            <span>{t("sorter.removeDuplicates")}</span>
          </label>
        </div>
        <ActionRow>
          <Button type="button" variant="outline" className="min-h-10" disabled={!text} onClick={() => setText(result)}>{t("textTools.replaceOriginal")}</Button>
          <CopyButton text={result} label={t("textTools.copy")} copiedLabel={t("textTools.copied")} />
          <ClearButton onClick={() => setText("")} label={t("textTools.clear")} disabled={!text} />
        </ActionRow>
      </ToolCard>
      <ToolCard>
        <TextArea id="sort-output" label={t("textTools.output")} value={result} readOnly rows={10} placeholder={t("textTools.empty")} />
      </ToolCard>
    </TextToolShell>
  )
}

"use client"

import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { characterBreakdown } from "@/lib/text-tools"
import { ActionRow, ClearButton, CopyButton, StatGrid, TextArea, TextToolShell, ToolCard, useTextToolsText } from "./shared"

export function CharacterCounterTool() {
  const { t, number } = useTextToolsText()
  const [text, setText] = useState("")
  const [limit, setLimit] = useState("")
  const stats = useMemo(() => characterBreakdown(text), [text])
  const max = limit.trim() === "" ? null : Math.max(0, Number(limit))
  const remaining = max === null || !Number.isFinite(max) ? null : max - stats.total

  return (
    <TextToolShell title={t("characterCounter.title")} description={t("characterCounter.description")}>
      <ToolCard>
        <TextArea id="char-counter-input" label={t("textTools.input")} value={text} onChange={setText} placeholder={t("textTools.empty")} rows={12} />
        <div className="max-w-xs">
          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-foreground">{t("characterCounter.limit")}</span>
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="0"
              className="min-h-10"
            />
          </label>
        </div>
        <ActionRow>
          <CopyButton text={text} label={t("textTools.copy")} copiedLabel={t("textTools.copied")} />
          <ClearButton onClick={() => { setText(""); setLimit("") }} label={t("textTools.clear")} disabled={!text && !limit} />
        </ActionRow>
      </ToolCard>
      <ToolCard>
        <h2 className="text-sm font-semibold text-foreground">{t("textTools.stats")}</h2>
        <StatGrid
          items={[
            { label: t("textTools.characters"), value: number(stats.total) },
            { label: t("textTools.noSpaces"), value: number(stats.withoutSpaces) },
            { label: t("characterCounter.letters"), value: number(stats.letters) },
            { label: t("characterCounter.numbers"), value: number(stats.numbers) },
            { label: t("characterCounter.spaces"), value: number(stats.spaces) },
            { label: t("characterCounter.special"), value: number(stats.special) },
            ...(remaining !== null
              ? [{ label: remaining >= 0 ? t("characterCounter.remaining") : t("characterCounter.overLimit"), value: number(Math.abs(remaining)) }]
              : []),
          ]}
        />
      </ToolCard>
    </TextToolShell>
  )
}

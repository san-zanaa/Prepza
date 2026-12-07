"use client"

import { useMemo, useState } from "react"
import { sentenceStats } from "@/lib/text-tools"
import { ActionRow, ClearButton, CopyButton, StatGrid, TextArea, TextToolShell, ToolCard, useTextToolsText } from "./shared"

export function SentenceCounterTool() {
  const { t, number } = useTextToolsText()
  const [text, setText] = useState("")
  const stats = useMemo(() => sentenceStats(text), [text])

  return (
    <TextToolShell title={t("sentenceCounter.title")} description={t("sentenceCounter.description")}>
      <ToolCard>
        <TextArea id="sentence-counter-input" label={t("textTools.input")} value={text} onChange={setText} placeholder={t("textTools.empty")} rows={12} />
        <ActionRow>
          <CopyButton text={text} label={t("textTools.copy")} copiedLabel={t("textTools.copied")} />
          <ClearButton onClick={() => setText("")} label={t("textTools.clear")} disabled={!text} />
        </ActionRow>
      </ToolCard>
      <ToolCard>
        <h2 className="text-sm font-semibold text-foreground">{t("textTools.stats")}</h2>
        <StatGrid
          items={[
            { label: t("textTools.sentences"), value: number(stats.sentences) },
            { label: t("textTools.words"), value: number(stats.words) },
            { label: t("textTools.characters"), value: number(stats.characters) },
            { label: t("textTools.paragraphs"), value: number(stats.paragraphs) },
            { label: t("sentenceCounter.avgWords"), value: number(stats.averageWords, 2) },
            { label: t("sentenceCounter.avgChars"), value: number(stats.averageCharacters, 2) },
          ]}
        />
      </ToolCard>
    </TextToolShell>
  )
}

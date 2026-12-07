"use client"

import { useMemo, useState } from "react"
import { analyzeText } from "@/lib/text-tools"
import { ActionRow, ClearButton, CopyButton, StatGrid, TextArea, TextToolShell, ToolCard, formatDuration, useTextToolsText } from "./shared"

export function WordCounterTool() {
  const { t, number } = useTextToolsText()
  const [text, setText] = useState("")
  const stats = useMemo(() => analyzeText(text), [text])

  return (
    <TextToolShell title={t("wordCounter.title")} description={t("wordCounter.description")}>
      <ToolCard>
        <TextArea id="word-counter-input" label={t("textTools.input")} value={text} onChange={setText} placeholder={t("textTools.empty")} rows={12} />
        <ActionRow>
          <CopyButton text={text} label={t("textTools.copy")} copiedLabel={t("textTools.copied")} />
          <ClearButton onClick={() => setText("")} label={t("textTools.clear")} disabled={!text} />
        </ActionRow>
      </ToolCard>
      <ToolCard>
        <h2 className="text-sm font-semibold text-foreground">{t("textTools.stats")}</h2>
        <StatGrid
          items={[
            { label: t("textTools.words"), value: number(stats.words) },
            { label: t("textTools.characters"), value: number(stats.characters) },
            { label: t("textTools.noSpaces"), value: number(stats.withoutWhitespace) },
            { label: t("textTools.sentences"), value: number(stats.sentences) },
            { label: t("textTools.paragraphs"), value: number(stats.paragraphs) },
            { label: t("textTools.readingTime"), value: formatDuration(stats.readingMinutes, t("textTools.minutes"), t("textTools.seconds")) },
            { label: t("textTools.speakingTime"), value: formatDuration(stats.speakingMinutes, t("textTools.minutes"), t("textTools.seconds")) },
          ]}
        />
      </ToolCard>
    </TextToolShell>
  )
}

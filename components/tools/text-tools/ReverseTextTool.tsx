"use client"

import { useMemo, useState } from "react"
import { reverseText, type ReverseMode } from "@/lib/text-tools"
import { ActionRow, ClearButton, CopyButton, TextArea, TextToolShell, ToolCard, useTextToolsText } from "./shared"
import { Button } from "@/components/ui/button"

const modes: { mode: ReverseMode; key: "reverse.text" | "reverse.words" | "reverse.wordOrder" | "reverse.lines" | "reverse.lineOrder" }[] = [
  { mode: "text", key: "reverse.text" },
  { mode: "words", key: "reverse.words" },
  { mode: "word-order", key: "reverse.wordOrder" },
  { mode: "lines", key: "reverse.lines" },
  { mode: "line-order", key: "reverse.lineOrder" },
]

export function ReverseTextTool() {
  const { t } = useTextToolsText()
  const [text, setText] = useState("")
  const [mode, setMode] = useState<ReverseMode>("text")
  const result = useMemo(() => reverseText(text, mode), [text, mode])

  return (
    <TextToolShell title={t("reverse.title")} description={t("reverse.description")}>
      <ToolCard>
        <TextArea id="reverse-input" label={t("textTools.input")} value={text} onChange={setText} placeholder={t("textTools.empty")} rows={10} />
        <div className="flex flex-wrap gap-2">
          {modes.map((item) => (
            <Button key={item.mode} type="button" variant={mode === item.mode ? "default" : "outline"} className="min-h-10" onClick={() => setMode(item.mode)}>
              {t(item.key)}
            </Button>
          ))}
        </div>
        <ActionRow>
          <Button type="button" variant="outline" className="min-h-10" disabled={!text} onClick={() => setText(result)}>{t("textTools.replaceOriginal")}</Button>
          <CopyButton text={result} label={t("textTools.copy")} copiedLabel={t("textTools.copied")} />
          <ClearButton onClick={() => setText("")} label={t("textTools.clear")} disabled={!text} />
        </ActionRow>
      </ToolCard>
      <ToolCard>
        <TextArea id="reverse-output" label={t("textTools.output")} value={result} readOnly rows={10} placeholder={t("textTools.empty")} />
      </ToolCard>
    </TextToolShell>
  )
}

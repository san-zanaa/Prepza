"use client"

import { useMemo, useState } from "react"
import { convertCase, type CaseMode } from "@/lib/text-tools"
import { ActionRow, ClearButton, CopyButton, TextArea, TextToolShell, ToolCard, useTextToolsText } from "./shared"
import { Button } from "@/components/ui/button"

const modes: { mode: CaseMode; key: "caseConverter.upper" | "caseConverter.lower" | "caseConverter.titleCase" | "caseConverter.sentenceCase" | "caseConverter.capitalized" | "caseConverter.alternating" | "caseConverter.inverse" }[] = [
  { mode: "upper", key: "caseConverter.upper" },
  { mode: "lower", key: "caseConverter.lower" },
  { mode: "title", key: "caseConverter.titleCase" },
  { mode: "sentence", key: "caseConverter.sentenceCase" },
  { mode: "capitalized", key: "caseConverter.capitalized" },
  { mode: "alternating", key: "caseConverter.alternating" },
  { mode: "inverse", key: "caseConverter.inverse" },
]

export function CaseConverterTool() {
  const { t } = useTextToolsText()
  const [text, setText] = useState("")
  const [mode, setMode] = useState<CaseMode>("upper")
  const result = useMemo(() => convertCase(text, mode), [text, mode])

  return (
    <TextToolShell title={t("caseConverter.title")} description={t("caseConverter.description")}>
      <ToolCard>
        <TextArea id="case-input" label={t("textTools.input")} value={text} onChange={setText} placeholder={t("textTools.empty")} rows={10} />
        <div className="flex flex-wrap gap-2">
          {modes.map((item) => (
            <Button
              key={item.mode}
              type="button"
              variant={mode === item.mode ? "default" : "outline"}
              className="min-h-10"
              onClick={() => setMode(item.mode)}
            >
              {t(item.key)}
            </Button>
          ))}
        </div>
        <ActionRow>
          <CopyButton text={result} label={t("textTools.copy")} copiedLabel={t("textTools.copied")} />
          <Button type="button" variant="outline" className="min-h-10" disabled={!text} onClick={() => setText(result)}>
            {t("textTools.replaceOriginal")}
          </Button>
          <ClearButton onClick={() => setText("")} label={t("textTools.clear")} disabled={!text} />
        </ActionRow>
      </ToolCard>
      <ToolCard>
        <TextArea id="case-output" label={t("textTools.output")} value={result} readOnly rows={10} placeholder={t("textTools.empty")} />
      </ToolCard>
    </TextToolShell>
  )
}

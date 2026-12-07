"use client"

import { useMemo, useState } from "react"
import { cleanSpaces, defaultSpaceCleanup, type SpaceCleanupOptions } from "@/lib/text-tools"
import { ActionRow, ClearButton, CopyButton, StatGrid, TextArea, TextToolShell, ToolCard, useTextToolsText } from "./shared"
import { Button } from "@/components/ui/button"

export function RemoveExtraSpacesTool() {
  const { t, number } = useTextToolsText()
  const [text, setText] = useState("")
  const [options, setOptions] = useState<SpaceCleanupOptions>(defaultSpaceCleanup)
  const out = useMemo(() => cleanSpaces(text, options), [text, options])

  function toggle(key: keyof SpaceCleanupOptions) {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const checks: { key: keyof SpaceCleanupOptions; label: string }[] = [
    { key: "trimEdges", label: t("removeSpaces.trimEdges") },
    { key: "collapseSpaces", label: t("removeSpaces.collapseSpaces") },
    { key: "trimLines", label: t("removeSpaces.trimLines") },
    { key: "removeEmptyLines", label: t("removeSpaces.removeEmptyLines") },
    { key: "removeExtraBlankLines", label: t("removeSpaces.removeExtraBlankLines") },
  ]

  return (
    <TextToolShell title={t("removeSpaces.title")} description={t("removeSpaces.description")}>
      <ToolCard>
        <TextArea id="spaces-input" label={t("textTools.input")} value={text} onChange={setText} placeholder={t("textTools.empty")} rows={10} />
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">{t("textTools.options")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {checks.map((item) => (
              <label key={item.key} className="flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <input type="checkbox" checked={options[item.key]} onChange={() => toggle(item.key)} className="size-4 accent-[var(--primary)]" />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
        <ActionRow>
          <Button type="button" className="min-h-10" onClick={() => setOptions({ trimEdges: true, collapseSpaces: true, trimLines: true, removeEmptyLines: true, removeExtraBlankLines: true })}>
            {t("removeSpaces.applyAll")}
          </Button>
          <Button type="button" variant="outline" className="min-h-10" disabled={!text} onClick={() => setText(out.result)}>
            {t("textTools.replaceOriginal")}
          </Button>
          <CopyButton text={out.result} label={t("textTools.copy")} copiedLabel={t("textTools.copied")} />
          <ClearButton onClick={() => setText("")} label={t("textTools.clear")} disabled={!text} />
        </ActionRow>
      </ToolCard>
      <ToolCard>
        <TextArea id="spaces-output" label={t("textTools.output")} value={out.result} readOnly rows={10} placeholder={t("textTools.empty")} />
        <StatGrid items={[
          { label: t("removeSpaces.spacesRemoved"), value: number(out.removedSpaces) },
          { label: t("removeSpaces.linesRemoved"), value: number(out.removedLines) },
        ]} />
      </ToolCard>
    </TextToolShell>
  )
}

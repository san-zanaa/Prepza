"use client"

import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import { ToolCard } from "@/components/dashboard/ToolCard"
import { Input } from "@/components/ui/input"
import { textTools, textToolsHub } from "@/data/text-tools/catalog"
import { useTextToolsText } from "./shared"

export function TextToolsGrid() {
  const { t, language } = useTextToolsText()
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return textTools
    return textTools.filter((tool) => {
      const hay = `${tool.name.en} ${tool.name.bn} ${tool.description.en} ${tool.description.bn}`.toLowerCase()
      return hay.includes(q)
    })
  }, [query])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-medium text-brand">{t("textTools.hub")}</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{textToolsHub.name[language]}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {textToolsHub.description[language]}
        </p>
      </header>

      <label className="relative block max-w-md">
        <span className="sr-only">{t("textTools.search")}</span>
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("textTools.search")}
          className="min-h-11 pl-9"
        />
      </label>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground">{t("textTools.noTools")}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}
    </div>
  )
}

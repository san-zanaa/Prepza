"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { ToolCard } from "@/components/dashboard/ToolCard"
import { Input } from "@/components/ui/input"
import { usePreferences } from "@/contexts/PreferencesContext"
import {
  imageHub,
  imageToolGroups,
  imageTools,
} from "@/data/image-tools/catalog"
import { useImageCopy } from "./shared"

export function ImageToolsGrid() {
  const [query, setQuery] = useState("")
  const { language } = usePreferences()
  const t = useImageCopy()
  const term = query.normalize("NFC").trim().toLowerCase()
  const visible = imageTools.filter((tool) =>
    [
      tool.id,
      ...Object.values(tool.name),
      ...Object.values(tool.description),
    ].some((value) => value.normalize("NFC").toLowerCase().includes(term))
  )

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {imageHub.name[language]}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {imageHub.description[language]}
        </p>
      </header>
      <label className="relative block max-w-md">
        <span className="sr-only">{t("search")}</span>
        <Search
          aria-hidden
          className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"
        />
        <Input
          type="search"
          className="pl-9"
          value={query}
          placeholder={t("search")}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {visible.length === 0 && (
        <p
          role="status"
          className="rounded-xl border border-dashed border-border bg-surface p-6 text-sm text-muted-foreground"
        >
          {t("noTools")}
        </p>
      )}
      {imageToolGroups.map((group) => {
        const cards = visible.filter((tool) => group.toolIds.includes(tool.id))
        const Icon = group.icon
        if (!cards.length) return null
        return (
          <section
            key={group.id}
            aria-labelledby={group.id}
            className="space-y-3"
          >
            <h2
              id={group.id}
              className="flex items-center gap-2 text-lg font-semibold"
            >
              <Icon aria-hidden className="size-5 text-brand" />
              {group.label[language]}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

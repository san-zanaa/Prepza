"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { ToolCard } from "@/components/dashboard/ToolCard"
import { Input } from "@/components/ui/input"
import { usePreferences } from "@/contexts/PreferencesContext"
import { documentHub, documentTools } from "@/data/document-tools"

export function DocumentToolsGrid() {
  const { language } = usePreferences()
  const [query, setQuery] = useState("")
  const search = language === "bn" ? "ডকুমেন্ট টুল খুঁজুন" : "Search document tools"
  const term = query.trim().normalize("NFC").toLowerCase()
  const visible = documentTools.filter((tool) => [tool.id, ...Object.values(tool.name), ...Object.values(tool.description)]
    .some((text) => text.normalize("NFC").toLowerCase().includes(term)))
  return <div className="mx-auto max-w-6xl space-y-7">
    <header><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{documentHub.name[language]}</h1><p className="mt-2 text-sm text-muted-foreground">{documentHub.description[language]}</p></header>
    <label className="relative block max-w-md">
      <span className="sr-only">{search}</span><Search aria-hidden className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground" />
      <Input type="search" className="pl-9" value={query} placeholder={search} onChange={(event) => setQuery(event.target.value)} />
    </label>
    {visible.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{visible.map((tool) => <ToolCard key={tool.id} tool={tool} />)}</div> :
      <p role="status" className="rounded-xl border border-dashed border-border bg-surface p-6 text-sm text-muted-foreground">{language === "bn" ? "কোনো টুল পাওয়া যায়নি।" : "No document tools match your search."}</p>}
  </div>
}

"use client"

import { useEffect, useId, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { usePreferences } from "@/contexts/PreferencesContext"
import { tools } from "@/data/tools"
import { cn } from "@/lib/utils"

type ToolSearchProps = {
  className?: string
}

const MAX_RESULTS = 6

export function ToolSearch({ className }: ToolSearchProps) {
  const { t, language } = usePreferences()
  const router = useRouter()
  const resultsId = useId()

  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const normalizedQuery = query.trim().toLowerCase()

  const results = tools
    .filter((tool) => {
      if (!normalizedQuery) return true
      return (
        tool.name[language].toLowerCase().includes(normalizedQuery) ||
        tool.description[language].toLowerCase().includes(normalizedQuery)
      )
    })
    .slice(0, MAX_RESULTS)

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  function goTo(href: string) {
    setOpen(false)
    setQuery("")
    router.push(href)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && results.length > 0) {
      event.preventDefault()
      goTo(results[0].href)
    }
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls={open ? resultsId : undefined}
        aria-label={t("common.searchLabel")}
        placeholder={t("common.search")}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        className="h-10 pr-3 pl-9 [&::-webkit-search-cancel-button]:hidden"
      />

      {open ? (
        <ul
          id={resultsId}
          className="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-[var(--shadow-card)]"
        >
          {results.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-muted-foreground">
              {t("common.noResults")}
            </li>
          ) : (
            results.map((tool) => {
              const Icon = tool.icon
              return (
                <li key={tool.id}>
                  <button
                    type="button"
                    onClick={() => goTo(tool.href)}
                    className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <span
                      aria-hidden
                      className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground"
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {tool.name[language]}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {tool.description[language]}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                  </button>
                </li>
              )
            })
          )}
        </ul>
      ) : null}
    </div>
  )
}

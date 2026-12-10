"use client"

import { useEffect, useId, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Search, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { usePreferences } from "@/contexts/PreferencesContext"
import { tools } from "@/data/tools"
import { cn } from "@/lib/utils"

type ToolSearchProps = {
  className?: string
  expandable?: boolean
}

const MAX_RESULTS = 6

export function ToolSearch({ className, expandable = false }: ToolSearchProps) {
  const { t, language } = usePreferences()
  const router = useRouter()
  const resultsId = useId()

  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState(!expandable)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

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
    if (!open && (!expandable || !expanded)) return

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current?.contains(event.target as Node)) return
      setOpen(false)
      if (expandable && !query) setExpanded(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      if (expandable) {
        setExpanded(false)
        setQuery("")
        triggerRef.current?.focus()
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [expanded, expandable, open, query])

  function goTo(href: string) {
    setOpen(false)
    setQuery("")
    if (expandable) setExpanded(false)
    router.push(href)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && results.length > 0) {
      event.preventDefault()
      goTo(results[0].href)
    }
  }

  return (
    <div
      ref={containerRef}
      data-search-expanded={expandable && expanded ? "true" : undefined}
      className={cn(
        "relative",
        expandable &&
          "navbar-tool-search z-20 shrink-0 transition-[width] duration-300 ease-out motion-reduce:transition-none",
        expandable &&
          (expanded
            ? "w-[min(5rem,calc(100vw-12rem))] min-[480px]:w-40 sm:w-56 md:w-52 lg:w-64"
            : "w-10"),
        className
      )}
    >
      {expandable ? (
        <button
          ref={triggerRef}
          type="button"
          aria-label={t("common.searchLabel")}
          title={t("common.searchLabel")}
          aria-expanded={expanded}
          onClick={() => {
            setExpanded(true)
            setOpen(true)
            requestAnimationFrame(() => inputRef.current?.focus())
          }}
          tabIndex={expanded ? -1 : 0}
          aria-hidden={expanded}
          className={cn(
            "pond-control absolute top-1/2 right-0 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-xl transition-[opacity,scale,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none",
            expanded
              ? "pointer-events-none scale-90 opacity-0"
              : "scale-100 opacity-100"
          )}
        >
          <Search className="size-4" aria-hidden />
        </button>
      ) : null}
      <div
        className={cn(
          "relative w-full",
          expandable &&
            "transition-opacity duration-200 ease-out motion-reduce:transition-none",
          expandable && expanded
            ? "opacity-100"
            : expandable && "pointer-events-none opacity-0"
        )}
        aria-hidden={expandable ? !expanded : undefined}
      >
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          ref={inputRef}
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
          tabIndex={expandable && !expanded ? -1 : 0}
          className={cn(
            "h-10 pl-9 [&::-webkit-search-cancel-button]:hidden",
            expandable
              ? "bg-background/90 pr-9 shadow-lg backdrop-blur-md"
              : "pr-3"
          )}
        />
        {expandable ? (
          <button
            type="button"
            aria-label={t("common.close")}
            title={t("common.close")}
            onClick={() => {
              setQuery("")
              setOpen(false)
              setExpanded(false)
              requestAnimationFrame(() => triggerRef.current?.focus())
            }}
            tabIndex={expanded ? 0 : -1}
            className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}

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
    </div>
  )
}

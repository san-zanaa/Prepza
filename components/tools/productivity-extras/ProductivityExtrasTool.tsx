"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import { ArrowRight, FileText, Keyboard, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { TypingSpeedTest } from "./TypingSpeedTest"
import { WordCounter } from "./WordCounter"
import { useProductivityText } from "./shared"

const tools = [
  { id: "typing", icon: Keyboard },
  { id: "counter", icon: FileText },
] as const

type Tool = (typeof tools)[number]["id"]

export function ProductivityExtrasTool() {
  const { label } = useProductivityText()
  const id = useId()
  const [selected, setSelected] = useState<Tool>("typing")
  const tabs = useRef<Partial<Record<Tool, HTMLButtonElement | null>>>({})
  const panels = useRef<Partial<Record<Tool, HTMLElement | null>>>({})

  function navigate(event: KeyboardEvent<HTMLButtonElement>, current: Tool) {
    const index = tools.findIndex(({ id }) => current === id)
    const destinations: Record<string, Tool> = {
      ArrowLeft: tools[(index + tools.length - 1) % tools.length].id,
      ArrowUp: tools[(index + tools.length - 1) % tools.length].id,
      ArrowRight: tools[(index + 1) % tools.length].id,
      ArrowDown: tools[(index + 1) % tools.length].id,
      Home: tools[0].id,
      End: tools[tools.length - 1].id,
    }
    const next = destinations[event.key]
    if (!next || !Object.hasOwn(destinations, event.key)) return
    event.preventDefault()
    setSelected(next)
    tabs.current[next]?.focus()
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl min-w-0 gap-5">
      <header className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-7">
        <p className="flex items-center gap-2 text-sm font-medium text-brand">
          <Zap aria-hidden className="size-4 shrink-0" />
          {label("tagline")}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          {label("title")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {label("intro")}
        </p>
      </header>
      <div
        role="tablist"
        aria-label={label("title")}
        className="grid gap-3 sm:grid-cols-2"
      >
        {tools.map(({ id: tool, icon: Icon }) => (
          <button
            key={tool}
            type="button"
            role="tab"
            id={`${id}-tab-${tool}`}
            ref={(button) => {
              tabs.current[tool] = button
            }}
            aria-selected={selected === tool}
            aria-controls={`${id}-panel-${tool}`}
            tabIndex={selected === tool ? 0 : -1}
            onKeyDown={(event) => navigate(event, tool)}
            onClick={() => {
              setSelected(tool)
              requestAnimationFrame(() => panels.current[tool]?.focus())
            }}
            className={cn(
              "group flex min-w-0 cursor-pointer items-start gap-3.5 rounded-xl border border-border bg-surface p-4 text-start shadow-[var(--shadow-card)] transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary",
              "aria-selected:border-primary aria-selected:bg-primary/10"
            )}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/15 text-brand">
              <Icon aria-hidden className="size-5" />
            </span>
            <span className="grid min-w-0 gap-1.5">
              <span className="font-semibold">{label(tool)}</span>
              <span className="text-sm leading-relaxed text-muted-foreground">
                {label(`${tool}Description`)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                {label(`${tool}Action`)}
                <ArrowRight aria-hidden className="size-4 shrink-0" />
              </span>
            </span>
          </button>
        ))}
      </div>
      {tools.map(({ id: tool }) => (
        <section
          key={tool}
          ref={(panel) => {
            panels.current[tool] = panel
          }}
          role="tabpanel"
          id={`${id}-panel-${tool}`}
          aria-labelledby={`${id}-tab-${tool}`}
          hidden={selected !== tool}
          tabIndex={0}
          className="min-w-0 scroll-mt-24 rounded-xl focus-visible:outline-2 focus-visible:outline-primary"
        >
          {tool === "typing" ? (
            <TypingSpeedTest active={selected === tool} />
          ) : (
            <WordCounter />
          )}
        </section>
      ))}
      <p className="text-sm text-muted-foreground">{label("privacy")}</p>
    </div>
  )
}

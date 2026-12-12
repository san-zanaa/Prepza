import { memo, useLayoutEffect, useRef } from "react"
import { cn } from "@/lib/utils"

export const PassagePreview = memo(function PassagePreview({
  passage,
  typed,
  active,
  finished,
  label,
  onFocusRequest,
  language = "en",
  splitCharacters = Array.from,
}: {
  passage: string
  typed: string
  active: boolean
  finished: boolean
  label: string
  onFocusRequest?: () => void
  language?: string
  splitCharacters?: (text: string) => string[]
}) {
  const frame = useRef<HTMLDivElement>(null)
  const caret = useRef<HTMLSpanElement>(null)
  const characters = splitCharacters(typed)

  useLayoutEffect(() => {
    const box = frame.current
    const cursor = caret.current
    if (!box) return
    if (!typed) {
      box.scrollTop = 0
      return
    }
    if (cursor) {
      const bounds = box.getBoundingClientRect()
      const position = cursor.getBoundingClientRect()
      const padding = 56
      if (position.bottom > bounds.bottom - padding) {
        box.scrollTop += position.bottom - bounds.bottom + padding
      }
      if (position.top < bounds.top + padding) {
        box.scrollTop += position.top - bounds.top - padding
      }
    }
  }, [active, passage, typed])

  return (
    <figure className="flex min-h-0 min-w-0 flex-1 flex-col">
      <figcaption className="sr-only">{label}</figcaption>
      <p className="sr-only" lang={language}>
        {passage}
      </p>
      <div
        ref={frame}
        aria-hidden
        lang={language}
        onPointerDown={(event) => {
          event.preventDefault()
          onFocusRequest?.()
        }}
        className={cn(
          "min-h-0 flex-1 cursor-text overflow-y-auto overflow-x-hidden rounded-2xl border border-border bg-surface py-5 sm:py-7",
          "font-mono text-[1.2rem] leading-[2.35] tracking-[0.01em] wrap-break-word whitespace-pre-wrap select-none",
          "sm:text-[1.45rem] sm:leading-[2.35] md:text-[1.7rem] md:leading-[2.3] lg:text-[1.85rem]",
          "focus:outline-none"
        )}
      >
        <div
          className="px-4 sm:px-8"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, transparent 0 calc(1lh - 1px), color-mix(in oklab, var(--border) 70%, transparent) calc(1lh - 1px) 1lh)",
          }}
        >
          {splitCharacters(passage).map((character, index) => {
            const matched = index < characters.length && character === characters[index]
            const mismatch = index < characters.length && !matched
            const current = index === characters.length && !finished
            return (
              <span
                key={index}
                ref={current ? caret : undefined}
                data-character-state={
                  current ? "current" : matched ? "correct" : mismatch ? "incorrect" : "pending"
                }
                className={cn(
                  "rounded-[3px] transition-colors duration-100",
                  !matched && !mismatch && !current && "text-foreground/80",
                  matched && "bg-positive/12 text-positive",
                  mismatch && "bg-destructive/12 text-destructive",
                  mismatch && character !== " " && "underline decoration-destructive/70 decoration-wavy underline-offset-[5px]",
                  mismatch && character === " " && "bg-destructive/20 shadow-[inset_0_-2px_0_0_var(--destructive)]",
                  current && "bg-sky-500/10 text-sky-700 shadow-[inset_0_-3px_0_0_#0284c7] dark:text-sky-300"
                )}
              >
                {current && character === " " ? "\u00A0" : character}
              </span>
            )
          })}
        </div>
      </div>
    </figure>
  )
})

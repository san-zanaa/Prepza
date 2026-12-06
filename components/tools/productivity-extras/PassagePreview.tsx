import { memo, useLayoutEffect, useRef } from "react"
import { cn } from "@/lib/utils"

export const PassagePreview = memo(function PassagePreview({
  passage,
  typed,
  active,
  finished,
  label,
}: {
  passage: string
  typed: string
  active: boolean
  finished: boolean
  label: string
}) {
  const frame = useRef<HTMLDivElement>(null)
  const caret = useRef<HTMLSpanElement>(null)
  const characters = Array.from(typed)

  useLayoutEffect(() => {
    const box = frame.current
    const cursor = caret.current
    if (!active || !box) return
    if (!typed) box.scrollTop = 0
    else if (cursor) {
      const bounds = box.getBoundingClientRect()
      const position = cursor.getBoundingClientRect()
      if (position.bottom > bounds.bottom - 12)
        box.scrollTop += position.bottom - bounds.bottom + 24
      if (position.top < bounds.top + 12)
        box.scrollTop += position.top - bounds.top - 24
    }
  }, [active, passage, typed])

  return (
    <figure className="min-w-0">
      <figcaption className="sr-only">{label}</figcaption>
      <p className="sr-only" lang="en">
        {passage}
      </p>
      <div
        ref={frame}
        aria-hidden
        lang="en"
        className="max-h-40 overflow-y-auto rounded-xl border border-border bg-background p-3 font-mono text-base leading-loose wrap-break-word whitespace-pre-wrap sm:max-h-48 sm:p-4 sm:text-lg"
      >
        {Array.from(passage, (character, index) => {
          const matched =
            index < characters.length && character === characters[index]
          const mismatch = index < characters.length && !matched
          const current = index === characters.length && !finished
          return (
            <span
              key={index}
              ref={current ? caret : undefined}
              data-character-state={
                current
                  ? "current"
                  : matched
                    ? "correct"
                    : mismatch
                      ? "incorrect"
                      : undefined
              }
              className={cn(
                "text-muted-foreground",
                matched && "font-semibold text-positive",
                mismatch &&
                  "rounded-sm bg-destructive/10 font-semibold text-destructive underline decoration-wavy underline-offset-4",
                current &&
                  "rounded-sm bg-primary/20 text-foreground outline-1 outline-primary",
                mismatch &&
                  character === " " &&
                  "border-b-2 border-dashed border-current"
              )}
            >
              {current && character === " " ? " " : character}
            </span>
          )
        })}
      </div>
    </figure>
  )
})

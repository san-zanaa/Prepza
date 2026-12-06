import { ChevronDown } from "lucide-react"
import type { ReactNode } from "react"

/** Shared input styling for the CV and letter editors. */
export const editorInputClass =
  "min-h-11 w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 aria-invalid:border-destructive disabled:opacity-60"

/** Collapsible form panel used by every document editor. */
export function EditorSection({
  title,
  initiallyOpen,
  children,
}: {
  title: string
  initiallyOpen?: boolean
  children: ReactNode
}) {
  return (
    <details
      open={initiallyOpen}
      className="group min-w-0 rounded-xl border border-border bg-surface"
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="flex flex-col gap-4 border-t border-border p-4">
        {children}
      </div>
    </details>
  )
}

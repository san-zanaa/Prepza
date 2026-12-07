"use client"

/**
 * PdfWorkspace — the shared iLovePDF-style shell for PDF tools: the document
 * preview takes the main column and the tool's settings/actions sit in a
 * panel beside it (stacked on smaller screens).
 *
 * HOW FUTURE PDF TOOLS USE IT
 * ---------------------------
 *   import { PdfWorkspace } from "@/components/shared/PdfWorkspace"
 *   import { PdfPreviewTabs } from "@/components/shared/PdfPreviewTabs"
 *
 *   <PdfWorkspace
 *     preview={
 *       <PdfPreviewTabs
 *         documents={[{ id: "1", label: file.name, source: file }]}
 *         activeId="1"
 *         onSelect={setActiveId}
 *       />
 *     }
 *     panel={<>…settings, actions, results…</>}
 *   />
 *
 * Combine it with `PdfPreviewTabs` (which wraps the shared `PdfPreview`
 * viewer) so uploads and processed outputs render inline — never behind an
 * eye icon or modal. Pass the drag props when the tool accepts drop files.
 */

import type { DragEvent, ReactNode } from "react"

import { cn } from "@/lib/utils"

type PdfWorkspaceProps = {
  /** Main column: usually `PdfPreviewTabs`. */
  preview: ReactNode
  /** Side column: upload controls, options, actions and results. */
  panel: ReactNode
  className?: string
  /** True while a dragged file hovers the workspace. */
  dragging?: boolean
  onDragOver?: (event: DragEvent<HTMLDivElement>) => void
  onDragLeave?: (event: DragEvent<HTMLDivElement>) => void
  onDrop?: (event: DragEvent<HTMLDivElement>) => void
}

export function PdfWorkspace({
  preview,
  panel,
  className,
  dragging,
  onDragOver,
  onDragLeave,
  onDrop,
}: PdfWorkspaceProps) {
  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        "grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]",
        dragging && "rounded-xl outline-2 outline-dashed outline-primary",
        className
      )}
    >
      <div className="flex min-w-0 flex-col gap-3">{preview}</div>
      <aside className="min-w-0 space-y-4 self-start rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
        {panel}
      </aside>
    </div>
  )
}

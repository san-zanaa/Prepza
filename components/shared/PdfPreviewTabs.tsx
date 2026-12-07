"use client"

/**
 * PdfPreviewTabs — inline preview workspace for tools that handle several
 * PDF documents (uploaded inputs plus processed outputs).
 *
 * The preview is always visible: uploads render automatically and, after a
 * tool finishes processing, switching `activeId` to the output shows the
 * result in the same workspace. When more than one document exists a
 * scrollable pill row lets the user switch between them — no eye icon, no
 * modal, no separate viewer per tool.
 *
 * Props
 * -----
 *   documents  every document that can be previewed (id, label, source)
 *   activeId   which document to show; falls back to the first entry
 *   onSelect   called with the chosen id when a pill is clicked
 *   height     preview height in px (default 600)
 */

import { PdfPreview, type PdfSource } from "@/components/shared/PdfPreview"
import { useTranslations } from "@/contexts/PreferencesContext"
import { cn } from "@/lib/utils"

export type PdfPreviewDocument = {
  id: string
  label: string
  source: PdfSource
  password?: string
}

type PdfPreviewTabsProps = {
  documents: PdfPreviewDocument[]
  activeId?: string
  onSelect?: (id: string) => void
  height?: number | string
  className?: string
}

export function PdfPreviewTabs({
  documents,
  activeId,
  onSelect,
  height = 600,
  className,
}: PdfPreviewTabsProps) {
  const { t } = useTranslations()
  const active = documents.find((document) => document.id === activeId) ?? documents[0]
  if (!active) return null

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      {documents.length > 1 && (
        <div
          role="group"
          aria-label={t("pdfPreview.documents")}
          className="flex gap-1.5 overflow-x-auto pb-1"
        >
          {documents.map((document) => (
            <button
              key={document.id}
              type="button"
              aria-pressed={document.id === active.id}
              onClick={() => onSelect?.(document.id)}
              className={cn(
                "block max-w-52 shrink-0 truncate rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                document.id === active.id
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
              title={document.label}
            >
              {document.label}
            </button>
          ))}
        </div>
      )}
      <PdfPreview source={active.source} password={active.password} title={active.label} height={height} />
    </div>
  )
}

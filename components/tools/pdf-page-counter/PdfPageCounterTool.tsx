"use client"

import { useEffect, useState } from "react"
import type { PDFDocumentProxy } from "pdfjs-dist"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { PdfPreview } from "@/components/shared/PdfPreview"
import { Button } from "@/components/ui/button"
import { PdfUpload, usePdfInput } from "@/components/tools/pdf-common/PdfInput"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"

type Stats = { doc: PDFDocumentProxy; width: number; height: number; portrait: number; landscape: number; square: number } | { doc: PDFDocumentProxy; error: true }

export function PdfPageCounterTool() {
  const { t, language } = useTranslations()
  const pdf = usePdfInput()
  const [stats, setStats] = useState<Stats | null>(null)
  const number = (value: number) => localizeNumber(value, language)
  useEffect(() => {
    if (!pdf.doc) return
    const doc = pdf.doc
    let cancelled = false
    void (async () => {
      try {
        let portrait = 0, landscape = 0, square = 0, width = 0, height = 0
        for (let index = 1; index <= doc.numPages; index++) {
          const page = await doc.getPage(index)
          if (cancelled) return
          const viewport = page.getViewport({ scale: 1 })
          if (index === 1) { width = viewport.width; height = viewport.height }
          if (Math.abs(viewport.width - viewport.height) < 0.01) square++
          else if (viewport.width > viewport.height) landscape++
          else portrait++
          page.cleanup()
        }
        if (!cancelled) setStats({ doc, width, height, portrait, landscape, square })
      } catch { if (!cancelled) setStats({ doc, error: true }) }
    })()
    return () => { cancelled = true }
  }, [pdf.doc])
  const current = stats?.doc === pdf.doc ? stats : null
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-6"><header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t("pageCounter.name")}</h1><p className="text-sm text-muted-foreground">{t("pageCounter.description")}</p></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"><PdfUpload busy={pdf.busy} onUpload={file => void pdf.upload(file)} onError={() => pdf.setError(t("mergePdf.invalid"))} />{pdf.busy && <p role="status">{t("rotatePdf.processing")}</p>}{pdf.error && <p role="alert" className="text-destructive">{pdf.error}</p>}
      {pdf.file && pdf.doc && <><div className="flex flex-wrap items-center gap-3"><p className="min-w-0 flex-1 break-all text-sm">{pdf.file.name} · {number(Number((pdf.file.size / 1024).toFixed(1)))} KB</p><Button type="button" variant="outline" disabled={pdf.busy} onClick={pdf.reset}>{t("splitPdf.remove")}</Button></div><div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-4" aria-live="polite"><div className="rounded-xl border border-border bg-background p-6"><p className="text-sm text-muted-foreground">{t("pageCounter.total")}</p><p className="mt-2 text-4xl font-semibold">{number(pdf.doc.numPages)}</p></div>{!current ? <p className="text-sm text-muted-foreground">{t("pageCounter.analyzing")}</p> : "error" in current ? <p className="text-sm text-destructive">{t("pageCounter.error")}</p> : <dl className="grid grid-cols-2 gap-3">{[[t("pageCounter.dimensions"), `${number(Number(current.width.toFixed(2)))} × ${number(Number(current.height.toFixed(2)))}`], [t("pageCounter.portrait"), number(current.portrait)], [t("pageCounter.landscape"), number(current.landscape)], [t("pageCounter.square"), number(current.square)]].map(([label, value]) => <div key={label} className="rounded-lg border border-border bg-background p-3"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>)}</dl>}</div><PdfPreview source={pdf.file} title={pdf.file.name} /></div></>}
    </section></main>
}

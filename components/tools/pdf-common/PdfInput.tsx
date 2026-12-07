"use client"

import { useEffect, useId, useRef, useState, type DragEvent } from "react"
import type { PDFDocumentProxy } from "pdfjs-dist"
import { Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getPdfjs } from "@/lib/pdfjs"

/** Local file loading shared by the page-numbering and counting tools. */
export function usePdfInput() {
  const { t } = useTranslations()
  const [file, setFile] = useState<File | null>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const token = useRef(0)
  useEffect(() => () => { token.current++ }, [])
  useEffect(() => () => { if (doc) void doc.loadingTask.destroy() }, [doc])
  async function upload(next: File) {
    if (busy) return
    setError("")
    if (!next.name.toLowerCase().endsWith(".pdf") || (next.type && next.type !== "application/pdf")) { setError(t("mergePdf.invalid")); return }
    const current = ++token.current
    setBusy(true)
    try {
      const pdfjs = await getPdfjs()
      const task = pdfjs.getDocument({ data: new Uint8Array(await next.arrayBuffer()) })
      try {
        const loaded = await task.promise
        if (!loaded.numPages) throw new Error("Empty PDF")
        if (current !== token.current) { await task.destroy(); return }
        setFile(next); setDoc(loaded)
      } catch (cause) { await task.destroy(); throw cause }
    } catch { if (current === token.current) setError(t("mergePdf.readError").replace("{file}", next.name)) }
    finally { if (current === token.current) setBusy(false) }
  }
  function reset() { token.current++; setFile(null); setDoc(null); setError(""); setBusy(false) }
  return { file, doc, busy, error, setError, upload, reset }
}

export function PdfUpload({ busy, onUpload, onError }: { busy: boolean; onUpload: (file: File) => void; onError: () => void }) {
  const { t } = useTranslations()
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  function drop(event: DragEvent) {
    event.preventDefault(); setDragging(false)
    if (busy) return
    if (event.dataTransfer.files.length === 1) onUpload(event.dataTransfer.files[0])
    else onError()
  }
  return <div onDragOver={event => { event.preventDefault(); if (!busy) setDragging(true) }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }} onDrop={drop} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center ${dragging ? "border-primary bg-accent" : "border-border"}`}><Upload className="size-8 text-brand" aria-hidden /><label htmlFor={id}>{t("splitPdf.upload")}</label><input ref={input} id={id} type="file" accept=".pdf,application/pdf" disabled={busy} className="sr-only" onChange={event => { const file = event.currentTarget.files?.[0]; if (file) onUpload(file); event.currentTarget.value = "" }} /><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{t("splitPdf.replace")}</Button><p className="text-xs text-muted-foreground">{t("mergePdf.privacy")}</p></div>
}

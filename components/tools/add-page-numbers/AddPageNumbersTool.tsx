"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Download } from "lucide-react"
import { PdfPreviewTabs } from "@/components/shared/PdfPreviewTabs"
import { Button } from "@/components/ui/button"
import { PdfUpload, usePdfInput } from "@/components/tools/pdf-common/PdfInput"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { addPageNumbers, pagesToNumber, type NumberSettings } from "@/lib/add-page-numbers"

const defaults: NumberSettings = { position: "bottomCenter", size: "12", start: "1", color: "#000000", pages: "all", pageInput: "", skipFirst: false }
type Preview = { file: File; settings: NumberSettings; url: string; bytes: Uint8Array }

export function AddPageNumbersTool() {
  const { t, language } = useTranslations()
  const pdf = usePdfInput()
  const [settings, setSettings] = useState<NumberSettings>(defaults)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [failed, setFailed] = useState<{ file: File; settings: NumberSettings } | null>(null)
  const [output, setOutput] = useState<string | null>(null)
  const [active, setActive] = useState("input")
  useEffect(() => () => { if (output) URL.revokeObjectURL(output) }, [output])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url) }, [preview])
  const indices = pdf.doc ? pagesToNumber(settings, pdf.doc.numPages) : null
  const valid = Boolean(pdf.file && indices)
  const current = preview?.file === pdf.file && preview?.settings === settings ? preview : null
  const previewFailed = failed?.file === pdf.file && failed?.settings === settings
  useEffect(() => {
    if (!pdf.file || !valid) return
    const file = pdf.file
    let cancelled = false
    const timer = window.setTimeout(() => {
      void addPageNumbers(file, settings).then(bytes => {
        if (cancelled) return
        const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }))
        setPreview({ file, settings, url, bytes }); setFailed(null); setActive("preview")
      }).catch(() => { if (!cancelled) setFailed({ file, settings }) })
    }, 500)
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [pdf.file, settings, valid])
  const number = (value: number) => localizeNumber(value, language)
  function change<K extends keyof NumberSettings>(key: K, value: NumberSettings[K]) { setSettings(previous => ({ ...previous, [key]: value })); setOutput(null); setActive("input") }
  function reset() { pdf.reset(); setSettings(defaults); setPreview(null); setFailed(null); setOutput(null); setActive("input") }
  function apply() { if (!current || pdf.busy) return; setOutput(URL.createObjectURL(new Blob([new Uint8Array(current.bytes)], { type: "application/pdf" }))); setActive("output") }
  const control = "w-full rounded-md border border-input bg-background p-2 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-6"><header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t("pageNumbers.name")}</h1><p className="text-sm text-muted-foreground">{t("pageNumbers.description")}</p></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"><PdfUpload busy={pdf.busy} onUpload={file => { setOutput(null); setActive("input"); void pdf.upload(file) }} onError={() => pdf.setError(t("mergePdf.invalid"))} />{pdf.busy && <p role="status">{t("rotatePdf.processing")}</p>}{pdf.error && <p role="alert" className="text-destructive">{pdf.error}</p>}
      {pdf.file && pdf.doc && <><div className="flex flex-wrap items-center gap-3"><p className="min-w-0 flex-1 break-all text-sm">{pdf.file.name} · {number(Number((pdf.file.size / 1024).toFixed(1)))} KB · {t("splitPdf.pages")}: {number(pdf.doc.numPages)}</p><Button type="button" variant="outline" disabled={pdf.busy} onClick={reset}>{t("splitPdf.remove")}</Button></div><div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-4">
      <label className="block space-y-1 text-sm">{t("watermark.position")}<select className={control} value={settings.position} onChange={event => change("position", event.target.value as NumberSettings["position"])}><option value="topLeft">{t("watermark.topLeft")}</option><option value="topCenter">{t("pageNumbers.topCenter")}</option><option value="topRight">{t("watermark.topRight")}</option><option value="bottomLeft">{t("watermark.bottomLeft")}</option><option value="bottomCenter">{t("pageNumbers.bottomCenter")}</option><option value="bottomRight">{t("watermark.bottomRight")}</option></select></label>
      <div className="grid grid-cols-2 gap-3"><label className="block space-y-1 text-sm">{t("watermark.fontSize")}<input className={control} type="number" min="6" max="100" value={settings.size} onChange={event => change("size", event.target.value)} /></label><label className="block space-y-1 text-sm">{t("pageNumbers.start")}<input className={control} type="number" min="0" max="999999" value={settings.start} onChange={event => change("start", event.target.value)} /></label></div><label className="flex items-center gap-3 text-sm">{t("watermark.color")}<input type="color" className="h-10 w-14 rounded border border-input bg-background focus-visible:outline-2 focus-visible:outline-ring" value={settings.color} onChange={event => change("color", event.target.value)} /></label><label className="block space-y-1 text-sm">{t("watermark.pages")}<select className={control} value={settings.pages} onChange={event => change("pages", event.target.value as NumberSettings["pages"])}><option value="all">{t("watermark.all")}</option><option value="selected">{t("watermark.selected")}</option></select></label>{settings.pages === "selected" && <label className="block space-y-1 text-sm">{t("watermark.pageInput")}<input className={control} value={settings.pageInput} onChange={event => change("pageInput", event.target.value)} /></label>}<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.skipFirst} onChange={event => change("skipFirst", event.target.checked)} />{t("pageNumbers.skip")}</label><p className="text-xs text-muted-foreground">{t("pageNumbers.hint")}</p>
      {!valid && <p role="alert" className="text-sm text-destructive">{t("pageNumbers.invalid")}</p>}{valid && !current && !previewFailed && <p role="status" className="text-sm text-muted-foreground">{t("watermark.previewLoading")}</p>}{previewFailed && <p role="alert" className="text-sm text-destructive">{t("pageNumbers.error")}</p>}
      <div className="flex flex-wrap gap-2"><Button type="button" disabled={pdf.busy || !current} onClick={apply}>{t("pageNumbers.name")}</Button>{output && <Button render={<a href={output} download="numbered-document.pdf" />}><Download aria-hidden />{t("mergePdf.download")}</Button>}{output && <Button type="button" variant="outline" onClick={reset}>{t("mergePdf.new")}</Button>}</div></div><PdfPreviewTabs activeId={active} onSelect={setActive} documents={[{ id: "input", label: pdf.file.name, source: pdf.file }, ...(current ? [{ id: "preview", label: t("pageNumbers.preview"), source: current.url }] : []), ...(output ? [{ id: "output", label: t("pageNumbers.result"), source: output }] : [])]} /></div></>}
    </section></main>
}

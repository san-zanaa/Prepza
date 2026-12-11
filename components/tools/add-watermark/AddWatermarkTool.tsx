"use client"

import { useEffect, useId, useRef, useState, type DragEvent } from "react"
import type { PDFDocumentProxy } from "pdfjs-dist"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Download, Upload } from "lucide-react"
import { PdfPreviewTabs } from "@/components/shared/PdfPreviewTabs"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getPdfjs } from "@/lib/pdfjs"
import { applyWatermark, selectedPages, type WatermarkSettings } from "@/lib/add-watermark"

const defaults: WatermarkSettings = { type: "text", text: "CONFIDENTIAL", font: "sans", fontSize: 48, color: "#555555", opacity: 40, rotation: 45, imageSize: 30, position: "center", pages: "all", pageInput: "", layer: "above" }
type Preview = { url: string; bytes: Uint8Array; file: File; image: File | null; settings: WatermarkSettings }

export function AddWatermarkTool() {
  const { t, language } = useTranslations()
  const [file, setFile] = useState<File | null>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [settings, setSettings] = useState<WatermarkSettings>(defaults)
  const [image, setImage] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [previewError, setPreviewError] = useState<WatermarkSettings | null>(null)
  const [output, setOutput] = useState<string | null>(null)
  const [active, setActive] = useState("input")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const imageInput = useRef<HTMLInputElement>(null)
  const request = useRef(0)
  const id = useId()
  useEffect(() => () => { request.current++ }, [])
  useEffect(() => () => { if (doc) void doc.loadingTask.destroy() }, [doc])
  useEffect(() => () => { if (imageUrl) URL.revokeObjectURL(imageUrl) }, [imageUrl])
  useEffect(() => () => { if (output) URL.revokeObjectURL(output) }, [output])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url) }, [preview])
  const indices = doc ? selectedPages(settings, doc.numPages) : null
  const inputValid = Boolean(file && doc && indices && (settings.type === "text" ? settings.text.trim() : image) && settings.fontSize >= 8 && settings.fontSize <= 200 && settings.imageSize >= 5 && settings.imageSize <= 100 && settings.opacity >= 0 && settings.opacity <= 100)
  const currentPreview = preview && preview.file === file && preview.image === image && preview.settings === settings ? preview : null
  useEffect(() => {
    if (!file || !inputValid) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      void applyWatermark(file, settings, image).then(bytes => {
        if (cancelled) return
        const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }))
        setPreview({ url, bytes, file, image, settings }); setPreviewError(null); setActive("preview")
      }).catch(() => { if (!cancelled) setPreviewError(settings) })
    }, 500)
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [file, settings, image, inputValid])
  const number = (value: number) => localizeNumber(value, language)
  function change<K extends keyof WatermarkSettings>(key: K, value: WatermarkSettings[K]) { setSettings(previous => ({ ...previous, [key]: value })); setOutput(null); setError(""); setActive("input") }
  async function upload(next: File) {
    if (busy) return
    setError("")
    if (!next.name.toLowerCase().endsWith(".pdf") || (next.type && next.type !== "application/pdf")) { setError(t("mergePdf.invalid")); return }
    const token = ++request.current
    setBusy(true)
    try {
      const pdfjs = await getPdfjs(); const loading = pdfjs.getDocument({ data: new Uint8Array(await next.arrayBuffer()) })
      try { const loaded = await loading.promise; if (!loaded.numPages) throw new Error("Empty PDF"); if (token !== request.current) { await loading.destroy(); return }; setDoc(loaded); setFile(next); setOutput(null); setActive("input") }
      catch (cause) { await loading.destroy(); throw cause }
    } catch { if (token === request.current) setError(t("mergePdf.readError").replace("{file}", next.name)) }
    finally { if (token === request.current) setBusy(false); if (input.current) input.current.value = "" }
  }
  async function uploadImage(next: File) {
    setError("")
    const name = next.name.toLowerCase()
    if ((!name.endsWith(".png") && !name.endsWith(".jpg") && !name.endsWith(".jpeg")) || (next.type && next.type !== "image/png" && next.type !== "image/jpeg")) { setError(t("watermark.imageInvalid")); if (imageInput.current) imageInput.current.value = ""; return }
    try {
      const signature = new Uint8Array(await next.slice(0, 8).arrayBuffer())
      const png = signature.length === 8 && [137,80,78,71,13,10,26,10].every((value, index) => signature[index] === value)
      const jpeg = signature.length >= 3 && signature[0] === 255 && signature[1] === 216 && signature[2] === 255
      if ((!png && !jpeg) || (png && !name.endsWith(".png")) || (jpeg && !/\.jpe?g$/.test(name))) throw new Error("Invalid image")
      const bitmap = await createImageBitmap(next); bitmap.close()
      setImage(next); setImageUrl(URL.createObjectURL(next)); setOutput(null); setActive("input")
    } catch { setError(t("watermark.imageInvalid")) }
    finally { if (imageInput.current) imageInput.current.value = "" }
  }
  function reset() { request.current++; setDoc(null); setFile(null); setImage(null); setImageUrl(null); setSettings(defaults); setPreview(null); setOutput(null); setActive("input"); setError(""); setPreviewError(null); setBusy(false); if (input.current) input.current.value = ""; if (imageInput.current) imageInput.current.value = "" }
  function drop(event: DragEvent) { event.preventDefault(); setDragging(false); if (busy) return; if (event.dataTransfer.files.length === 1) void upload(event.dataTransfer.files[0]); else setError(t("mergePdf.invalid")) }
  function apply() { if (!currentPreview || busy) return; setOutput(URL.createObjectURL(new Blob([new Uint8Array(currentPreview.bytes)], { type: "application/pdf" }))); setActive("output") }
  const control = "w-full rounded-md border border-input bg-background p-2 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-6"><header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t("watermark.name")}</h1><p className="text-sm text-muted-foreground">{t("watermark.description")}</p></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"><div onDragOver={event => { event.preventDefault(); if (!busy) setDragging(true) }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }} onDrop={drop} className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center ${dragging ? "border-primary bg-accent" : "border-border"}`}><Upload className="size-8 text-brand" aria-hidden /><label htmlFor={id}>{t("splitPdf.upload")}</label><input ref={input} id={id} type="file" accept=".pdf,application/pdf" disabled={busy} className="sr-only" onChange={event => { const next = event.currentTarget.files?.[0]; if (next) void upload(next) }} /><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{t("splitPdf.replace")}</Button><p className="text-xs text-muted-foreground">{t("mergePdf.privacy")}</p></div>
      {busy && <p role="status">{t("rotatePdf.processing")}</p>}{error && <p role="alert" className="text-destructive">{error}</p>}
      {file && doc && <><div className="flex flex-wrap items-center gap-3"><p className="min-w-0 flex-1 break-all text-sm">{file.name} · {number(Number((file.size / 1024).toFixed(1)))} KB · {t("splitPdf.pages")}: {number(doc.numPages)}</p><Button type="button" variant="outline" disabled={busy} onClick={reset}>{t("splitPdf.remove")}</Button></div><div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-4">
      <label className="block space-y-1 text-sm">{t("watermark.type")}<select className={control} value={settings.type} onChange={event => change("type", event.target.value as WatermarkSettings["type"])}><option value="text">{t("watermark.text")}</option><option value="image">{t("watermark.image")}</option></select></label>
      {settings.type === "text" ? <><label className="block space-y-1 text-sm">{t("watermark.textLabel")}<input className={control} value={settings.text} maxLength={150} onChange={event => change("text", event.target.value)} /></label><p className="text-xs text-muted-foreground">{t("watermark.textHint")}</p><div className="grid grid-cols-2 gap-3"><label className="block space-y-1 text-sm">{t("watermark.font")}<select className={control} value={settings.font} onChange={event => change("font", event.target.value as WatermarkSettings["font"])}><option value="sans">Helvetica</option><option value="serif">Times</option><option value="mono">Courier</option></select></label><label className="block space-y-1 text-sm">{t("watermark.fontSize")}<input className={control} type="number" min="8" max="200" value={settings.fontSize} onChange={event => change("fontSize", Number(event.target.value))} /></label></div><label className="flex items-center gap-3 text-sm">{t("watermark.color")}<input type="color" className="h-10 w-14 rounded border border-input bg-background focus-visible:outline-2 focus-visible:outline-ring" value={settings.color} onChange={event => change("color", event.target.value)} /></label></> : <><label className="block space-y-1 text-sm">{t("watermark.imageUpload")}<input ref={imageInput} type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" className={control} onChange={event => { const next = event.currentTarget.files?.[0]; if (next) void uploadImage(next) }} /></label>{imageUrl && image && <div className="flex items-center gap-2"><Image src={imageUrl} alt={image.name} width={100} height={100} unoptimized className="size-20 rounded border border-border object-contain" /><span className="min-w-0 flex-1 truncate text-sm">{image.name}</span><Button type="button" variant="outline" onClick={() => { setImage(null); setImageUrl(null); setOutput(null); setActive("input") }}>{t("splitPdf.remove")}</Button></div>}<label className="block space-y-1 text-sm">{t("watermark.imageSize")}: {number(settings.imageSize)}%<input className="w-full accent-primary" type="range" min="5" max="100" value={settings.imageSize} onChange={event => change("imageSize", Number(event.target.value))} /></label></>}
      <label className="block space-y-1 text-sm">{t("watermark.opacity")}: {number(settings.opacity)}%<input className="w-full accent-primary" type="range" min="0" max="100" value={settings.opacity} onChange={event => change("opacity", Number(event.target.value))} /></label><label className="block space-y-1 text-sm">{t("watermark.rotation")}<select className={control} value={settings.rotation} onChange={event => change("rotation", Number(event.target.value))}><option value="0">{t("watermark.horizontal")}</option><option value="45">{t("watermark.diagonal")} (45°)</option><option value="-45">{t("watermark.diagonal")} (-45°)</option><option value="90">90°</option></select></label><label className="block space-y-1 text-sm">{t("watermark.position")}<select className={control} value={settings.position} onChange={event => change("position", event.target.value as WatermarkSettings["position"])}>{(["center", "top", "bottom", "topLeft", "topRight", "bottomLeft", "bottomRight"] as const).map(position => <option key={position} value={position}>{t(`watermark.${position}`)}</option>)}</select></label>
      <label className="block space-y-1 text-sm">{t("watermark.pages")}<select className={control} value={settings.pages} onChange={event => change("pages", event.target.value as WatermarkSettings["pages"])}>{(["all", "odd", "even", "selected"] as const).map(value => <option key={value} value={value}>{t(`watermark.${value}`)}</option>)}</select></label>{settings.pages === "selected" && <label className="block space-y-1 text-sm">{t("watermark.pageInput")}<input className={control} value={settings.pageInput} onChange={event => change("pageInput", event.target.value)} />{!indices && <span className="block text-destructive">{t("watermark.pageError")}</span>}</label>}
      <label className="block space-y-1 text-sm">{t("watermark.layer")}<select className={control} value={settings.layer} onChange={event => change("layer", event.target.value as WatermarkSettings["layer"])}><option value="above">{t("watermark.above")}</option><option value="below">{t("watermark.below")}</option></select></label>{settings.layer === "below" && <p className="text-xs text-muted-foreground">{t("watermark.belowNote")}</p>}
      {inputValid && !currentPreview && previewError !== settings && <p role="status" className="text-sm text-muted-foreground">{t("watermark.previewLoading")}</p>}{previewError === settings && <p role="alert" className="text-sm text-destructive">{t("watermark.error")}</p>}{!indices && settings.pages !== "selected" && <p role="alert" className="text-sm text-destructive">{t("watermark.pageError")}</p>}
      <div className="flex flex-wrap gap-2"><Button type="button" disabled={busy || !currentPreview} onClick={apply}>{t("watermark.name")}</Button>{output && <Button render={<a href={output} download="watermarked-document.pdf" />}><Download aria-hidden />{t("mergePdf.download")}</Button>}{output && <Button type="button" variant="outline" onClick={reset}>{t("mergePdf.new")}</Button>}</div></div><PdfPreviewTabs activeId={active} onSelect={setActive} documents={[{ id: "input", label: file.name, source: file }, ...(currentPreview ? [{ id: "preview", label: t("watermark.preview"), source: currentPreview.url }] : []), ...(output ? [{ id: "output", label: t("watermark.result"), source: output }] : [])]} /></div></>}
    </section></main>
}

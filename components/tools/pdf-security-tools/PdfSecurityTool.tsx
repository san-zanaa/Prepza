"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Download, Eye, EyeOff } from "lucide-react"
import { PdfPreviewTabs, type PdfPreviewDocument } from "@/components/shared/PdfPreviewTabs"
import { PdfUpload, usePdfInput } from "@/components/tools/pdf-common/PdfInput"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { getPdfjs } from "@/lib/pdfjs"

type Mode = "protect" | "unlock"
type WorkerMessage = { ok: true; buffer: ArrayBuffer } | { ok: false; code: string }
type Result = { url: string; password?: string; pages: number }
const MAX_BYTES = 30 * 1024 * 1024

function strongPassword(password: string): boolean {
  const categories = [/[a-z]/.test(password), /[A-Z]/.test(password), /[0-9]/.test(password), /[^a-zA-Z0-9\s]/.test(password)].filter(Boolean).length
  return password.length >= 12 && new TextEncoder().encode(password).length <= 100 && !password.includes("\0") && categories >= 3
}

export function PdfSecurityTool({ mode }: { mode: Mode }) {
  const { t, language } = useTranslations()
  const pdf = usePdfInput()
  const [lockedFile, setLockedFile] = useState<File | null>(null)
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [shown, setShown] = useState(false)
  const [permission, setPermission] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [active, setActive] = useState("input")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const worker = useRef<Worker | null>(null)
  const request = useRef(0)
  useEffect(() => () => { request.current++; worker.current?.terminate(); worker.current = null }, [])
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url) }, [result])
  const file = mode === "protect" ? pdf.file : lockedFile
  const valid = mode === "protect" ? strongPassword(password) && password === confirmation : Boolean(password && !password.includes("\0") && permission)
  const number = (n: number) => localizeNumber(n, language)
  function clearOutput() { setResult(null); setActive("input"); setError("") }
  function reset() { request.current++; worker.current?.terminate(); worker.current = null; pdf.reset(); setLockedFile(null); setPassword(""); setConfirmation(""); setPermission(false); setShown(false); clearOutput(); setBusy(false) }
  function upload(next: File) {
    if (busy || pdf.busy) return
    if (next.size > MAX_BYTES) { setError(t("pdfSecurityTools.tooLarge")); return }
    if (!next.name.toLowerCase().endsWith(".pdf") || (next.type && next.type !== "application/pdf")) { setError(t("mergePdf.invalid")); return }
    setPassword(""); setConfirmation(""); setPermission(false); clearOutput()
    if (mode === "protect") void pdf.upload(next)
    else setLockedFile(next)
  }
  async function process() {
    if (!file || !valid || busy || (mode === "protect" && !pdf.doc)) return
    const current = ++request.current
    const original = file
    const secret = password
    setBusy(true); setError(""); setResult(null)
    try {
      const bytes = await original.arrayBuffer()
      if (current !== request.current) return
      const instance = new Worker("/pdf-security/security-worker.js", { type: "module" })
      worker.current = instance
      const response = await new Promise<WorkerMessage>((resolve, reject) => {
        const timeout = window.setTimeout(() => reject(new Error("TIMEOUT")), 120000)
        instance.onmessage = event => { window.clearTimeout(timeout); resolve(event.data as WorkerMessage) }
        instance.onerror = event => { event.preventDefault(); window.clearTimeout(timeout); reject(new Error("WORKER")) }
        instance.onmessageerror = () => { window.clearTimeout(timeout); reject(new Error("WORKER")) }
        instance.postMessage({ mode, buffer: bytes, password: secret }, [bytes])
      })
      if (!response.ok) throw new Error(response.code)
      if (current !== request.current) return
      const resultBytes = new Uint8Array(response.buffer)
      const pdfjs = await getPdfjs()
      const validation = pdfjs.getDocument({ data: resultBytes.slice(), ...(mode === "protect" ? { password: secret } : {}) })
      let pages: number
      try { const verified = await validation.promise; pages = verified.numPages; if (!pages || (mode === "protect" && pages !== pdf.doc?.numPages)) throw new Error("INVALID") }
      finally { await validation.destroy() }
      if (current !== request.current) return
      setResult({ url: URL.createObjectURL(new Blob([resultBytes.slice()], { type: "application/pdf" })), ...(mode === "protect" ? { password: secret } : {}), pages }); setActive("output")
    } catch (cause) {
      if (current === request.current) {
        const code = cause instanceof Error ? cause.message : "UNSUPPORTED"
        const key = code === "WRONG_PASSWORD" ? "wrongPassword" : code === "NOT_PROTECTED" ? "notProtected" : code === "ALREADY_PROTECTED" ? "alreadyProtected" : "unsupported"
        setError(t(`pdfSecurityTools.${key}`))
      }
    } finally { worker.current?.terminate(); worker.current = null; if (current === request.current) setBusy(false) }
  }
  const inputClass = "min-w-0 w-full rounded-md border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
  const documents: PdfPreviewDocument[] = file && mode === "protect" ? [{ id: "input", label: file.name, source: file }] : []
  if (result) documents.push({ id: "output", label: t(mode === "protect" ? "pdfSecurityTools.protectedResult" : "pdfSecurityTools.unlockedResult"), source: result.url, ...(result.password ? { password: result.password } : {}) })
  return <main className="mx-auto flex w-full max-w-6xl flex-col gap-6"><header className="space-y-3"><Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link><h1 className="text-2xl font-semibold">{t(`pdfSecurityTools.${mode}`)}</h1><p className="text-sm text-muted-foreground">{t(mode === "protect" ? "pdfSecurityTools.protectDescription" : "pdfSecurityTools.unlockDescription")}</p></header>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"><PdfUpload busy={busy || pdf.busy} onUpload={upload} onError={() => setError(t("mergePdf.invalid"))} /><p className="text-xs text-muted-foreground">{t("pdfSecurityTools.tooLarge")}</p>{(busy || pdf.busy) && <p role="status">{t("pdfSecurityTools.processing")}</p>}{(error || pdf.error) && <p role="alert" className="text-sm text-destructive">{error || pdf.error}</p>}
      {file && <><div className="flex flex-wrap items-center gap-3"><p className="min-w-0 flex-1 break-all text-sm">{file.name} · {number(Number((file.size / 1024).toFixed(1)))} KB{mode === "protect" && pdf.doc ? ` · ${t("splitPdf.pages")}: ${number(pdf.doc.numPages)}` : result ? ` · ${t("splitPdf.pages")}: ${number(result.pages)}` : ""}</p><Button type="button" variant="outline" disabled={busy} onClick={reset}>{t("splitPdf.remove")}</Button></div><div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-4"><div className="space-y-3 rounded-lg border border-border bg-background p-4"><p className="text-sm text-muted-foreground">{t(mode === "protect" ? "pdfSecurityTools.needed" : "pdfSecurityTools.lockedHint")}</p><label className="block space-y-1 text-sm">{t("pdfSecurityTools.password")}<input className={inputClass} type={shown ? "text" : "password"} autoComplete={mode === "protect" ? "new-password" : "current-password"} value={password} onChange={event => { setPassword(event.target.value); clearOutput() }} /></label>{mode === "protect" && <><label className="block space-y-1 text-sm">{t("pdfSecurityTools.confirm")}<input className={inputClass} type={shown ? "text" : "password"} autoComplete="new-password" value={confirmation} onChange={event => { setConfirmation(event.target.value); clearOutput() }} /></label><p className="text-xs text-muted-foreground">{t("pdfSecurityTools.requirements")}</p>{password && !strongPassword(password) && <p role="alert" className="text-sm text-destructive">{t("pdfSecurityTools.strength")}</p>}{confirmation && password !== confirmation && <p role="alert" className="text-sm text-destructive">{t("pdfSecurityTools.mismatch")}</p>}<p className="text-sm font-medium">{t("pdfSecurityTools.encryption")}</p></>}
      <Button type="button" variant="ghost" onClick={() => setShown(!shown)}>{shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}{t(shown ? "pdfSecurityTools.hide" : "pdfSecurityTools.show")}</Button>{mode === "unlock" && <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={permission} onChange={event => { setPermission(event.target.checked); clearOutput() }} />{t("pdfSecurityTools.permission")}</label>}</div><div className="flex flex-wrap gap-2"><Button type="button" disabled={busy || pdf.busy || !valid || (mode === "protect" && !pdf.doc)} onClick={() => void process()}>{t(`pdfSecurityTools.${mode}`)}</Button>{result && <Button render={<a href={result.url} download={mode === "protect" ? "protected-document.pdf" : "unlocked-document.pdf"} />}><Download aria-hidden />{t(mode === "protect" ? "pdfSecurityTools.downloadProtected" : "pdfSecurityTools.downloadUnlocked")}</Button>}{result && <Button type="button" variant="outline" onClick={reset}>{t("mergePdf.new")}</Button>}</div>{result && <p role="status" className="text-sm text-positive">{t(mode === "protect" ? "pdfSecurityTools.successProtected" : "pdfSecurityTools.successUnlocked")}</p>}</div>{documents.length > 0 && <PdfPreviewTabs documents={documents} activeId={active} onSelect={setActive} />}</div></>}
    </section></main>
}

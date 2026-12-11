"use client"
import { useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Download, Eye, EyeOff } from "lucide-react"
import { PdfUpload, usePdfInput } from "@/components/tools/pdf-common/PdfInput"
import { PdfPreview } from "@/components/shared/PdfPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"

export function PdfSecurityTool() {
  const { t } = useTranslations()
  const pdf = usePdfInput()
  const [tab, setTab] = useState<"protect"|"unlock">("protect")
  // protect
  const [pw, setPw] = useState("")
  const [confirm, setConfirm] = useState("")
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [out, setOut] = useState<string|null>(null)
  const [err, setErr] = useState<string|null>(null)
  // unlock
  const [upw, setUpw] = useState("")
  const [ushow, setUshow] = useState(false)
  const [ubusy, setUbusy] = useState(false)
  const [uout, setUout] = useState<string|null>(null)
  const [uerr, setUerr] = useState<string|null>(null)
  const [ufile, setUfile] = useState<File|null>(null)
  const workerRef = useRef<Worker|null>(null)
  function getWorker() {
    if (!workerRef.current) workerRef.current = new Worker("/pdf-security/security-worker.js", { type: "module" })
    return workerRef.current
  }
  async function protect() {
    if (!pdf.file || pw !== confirm || pw.length < 4) { setErr("Passwords must match and be at least 4 chars"); return }
    setBusy(true); setErr(null)
    const buf = await pdf.file.arrayBuffer()
    const worker = getWorker()
    worker.onmessage = (e) => {
      setBusy(false)
      if (e.data.ok) {
        const url = URL.createObjectURL(new Blob([e.data.buffer], { type: "application/pdf" }))
        setOut(url)
      } else setErr(e.data.code)
    }
    worker.postMessage({ mode: "protect", buffer: buf, password: pw }, [buf])
  }
  async function unlock() {
    if (!ufile || !upw) { setUerr("Enter password"); return }
    setUbusy(true); setUerr(null)
    const buf = await ufile.arrayBuffer()
    const worker = getWorker()
    worker.onmessage = (e) => {
      setUbusy(false)
      if (e.data.ok) {
        const url = URL.createObjectURL(new Blob([e.data.buffer], { type: "application/pdf" }))
        setUout(url)
      } else setUerr(e.data.code)
    }
    worker.postMessage({ mode: "unlock", buffer: buf, password: upw }, [buf])
  }
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="space-y-3">
        <Link href="/tools" className="inline-flex items-center gap-1 rounded text-sm text-muted-foreground"><ArrowLeft className="size-4" aria-hidden />{t("common.backToDashboard")}</Link>
        <h1 className="text-2xl font-semibold">PDF Security</h1>
      </header>
      <div className="flex gap-2">
        <Button variant={tab==="protect"?"default":"outline"} onClick={()=>setTab("protect")}>Protect PDF</Button>
        <Button variant={tab==="unlock"?"default":"outline"} onClick={()=>setTab("unlock")}>Unlock PDF</Button>
      </div>
      {tab==="protect" && (
        <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6">
          <PdfUpload busy={pdf.busy} onUpload={f=>{setOut(null);void pdf.upload(f)}} onError={()=>pdf.setError("Invalid PDF")} />
          {pdf.busy && <p role="status">Processing...</p>}
          {pdf.error && <p role="alert" className="text-destructive">{pdf.error}</p>}
          {pdf.file && pdf.doc && (
            <>
              <p className="text-sm">{pdf.file.name} · {(pdf.file.size/1024).toFixed(1)} KB · {pdf.doc.numPages} pages</p>
              <div className="grid gap-3">
                <label className="block text-sm">Password<input className="w-full rounded-md border border-input bg-background p-2" type={show?"text":"password"} value={pw} onChange={e=>setPw(e.target.value)} />
                <button type="button" onClick={()=>setShow(s=>!s)}>{show?<EyeOff/>:<Eye/>}</button></label>
                <label className="block text-sm">Confirm password<input className="w-full rounded-md border border-input bg-background p-2" type={show?"text":"password"} value={confirm} onChange={e=>setConfirm(e.target.value)} /></label>
              </div>
              {err && <p role="alert" className="text-destructive">{err}</p>}
              <div className="flex gap-2">
                <Button disabled={busy} onClick={protect}>Protect PDF</Button>
                {out && <Button render={<a href={out} download="protected-document.pdf" />} nativeButton={false}><Download aria-hidden />Download Protected PDF</Button>}
              </div>
              <PdfPreview source={pdf.file} title={pdf.file.name} />
              {out && <PdfPreview source={out} title="protected-document.pdf" />}
            </>
          )}
        </section>
      )}
      {tab==="unlock" && (
        <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6">
          <PdfUpload busy={false} onUpload={f=>{setUout(null);setUfile(f)}} onError={()=>setUerr("Invalid PDF")} />
          {ufile && <p className="text-sm">{ufile.name} · {(ufile.size/1024).toFixed(1)} KB</p>}
          <label className="block text-sm">Password<input className="w-full rounded-md border border-input bg-background p-2" type={ushow?"text":"password"} value={upw} onChange={e=>setUpw(e.target.value)} />
          <button type="button" onClick={()=>setUshow(s=>!s)}>{ushow?<EyeOff/>:<Eye/>}</button></label>
          {uerr && <p role="alert" className="text-destructive">{uerr}</p>}
          <div className="flex gap-2">
            <Button disabled={ubusy || !ufile} onClick={unlock}>Unlock PDF</Button>
            {uout && <Button render={<a href={uout} download="unlocked-document.pdf" />} nativeButton={false}><Download aria-hidden />Download Unlocked PDF</Button>}
          </div>
          {uout && <PdfPreview source={uout} title="unlocked-document.pdf" />}
        </section>
      )}
    </main>
  )
}

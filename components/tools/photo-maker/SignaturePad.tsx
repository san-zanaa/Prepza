"use client"

import { useRef, useState, type PointerEvent } from "react"
import { PenLine } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { canvasToBlob } from "@/lib/image-processing"

const WIDTH = 600
const HEIGHT = 160

export function SignaturePad({
  onSelect,
  disabled,
}: {
  onSelect: (file: File) => Promise<void>
  disabled: boolean
}) {
  const { t } = useTranslations()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef<number | null>(null)
  const [hasInk, setHasInk] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const [error, setError] = useState(false)
  const busy = disabled || preparing

  function draw(event: PointerEvent<HTMLCanvasElement>, start: boolean) {
    const canvas = event.currentTarget
    const context = canvas.getContext("2d")
    if (!context) {
      setError(true)
      return
    }
    const bounds = canvas.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) * WIDTH) / bounds.width
    const y = ((event.clientY - bounds.top) * HEIGHT) / bounds.height

    if (start) {
      pointer.current = event.pointerId
      canvas.setPointerCapture(event.pointerId)
      context.fillStyle = "#171b2d"
      context.beginPath()
      context.arc(x, y, 2, 0, Math.PI * 2)
      context.fill()
      context.strokeStyle = context.fillStyle
      context.lineWidth = 4
      context.lineCap = "round"
      context.lineJoin = "round"
      context.beginPath()
      context.moveTo(x, y)
      setHasInk(true)
      setError(false)
    } else {
      context.lineTo(x, y)
      context.stroke()
      context.beginPath()
      context.moveTo(x, y)
    }
  }

  function finish(event: PointerEvent<HTMLCanvasElement>) {
    if (pointer.current === event.pointerId) pointer.current = null
  }

  function clear() {
    canvasRef.current?.getContext("2d")?.clearRect(0, 0, WIDTH, HEIGHT)
    pointer.current = null
    setHasInk(false)
    setError(false)
  }

  async function useSignature() {
    const canvas = canvasRef.current
    if (!canvas || !hasInk || busy) return

    pointer.current = null
    setPreparing(true)
    setError(false)
    try {
      const blob = await canvasToBlob(canvas, "image/png")
      if (canvasRef.current !== canvas) return
      await onSelect(new File([blob], "signature.png", { type: blob.type }))
    } catch {
      setError(true)
    } finally {
      setPreparing(false)
    }
  }

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <PenLine className="size-4 text-brand" aria-hidden />
        {t("photoMaker.signature.draw")}
      </h2>
      <p className="text-sm text-muted-foreground">
        {t("photoMaker.signature.drawHint")}
      </p>
      <div className="overflow-hidden rounded-lg border border-input bg-white">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          role="img"
          aria-label={t("photoMaker.signature.draw")}
          className="block h-auto w-full touch-none cursor-crosshair"
          onPointerDown={(event) => {
            if (!busy && pointer.current === null && event.button === 0) {
              draw(event, true)
            }
          }}
          onPointerMove={(event) => {
            if (!busy && pointer.current === event.pointerId) draw(event, false)
          }}
          onPointerUp={finish}
          onPointerCancel={finish}
          onLostPointerCapture={finish}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={busy || !hasInk} onClick={useSignature}>
          {t(preparing ? "photoMaker.loading" : "photoMaker.signature.use")}
        </Button>
        <Button type="button" variant="outline" disabled={busy || !hasInk} onClick={clear}>
          {t("photoMaker.signature.clear")}
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{t("photoMaker.signature.error")}</p>}
    </section>
  )
}

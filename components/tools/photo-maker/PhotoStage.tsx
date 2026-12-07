"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"

import { useTranslations } from "@/contexts/PreferencesContext"
import { useElementSize } from "@/hooks/useElementSize"
import {
  applyCropDrag,
  cropToPercent,
  type CropHandle,
  type CropRect,
  type FrameSize,
} from "@/lib/crop"
import { fitWithin } from "@/lib/image-processing"
import type { LocalizedText } from "@/types"

type CornerHandle = Exclude<CropHandle, "move">

type PhotoStageProps = {
  source: HTMLCanvasElement
  crop: CropRect
  aspect: number | null
  busy: boolean
  onCropChange: (rect: CropRect) => void
}

const CORNER_HANDLES: {
  id: CornerHandle
  position: string
  cursor: string
  label: LocalizedText
}[] = [
  {
    id: "nw",
    position: "-top-1.5 -left-1.5",
    cursor: "cursor-nwse-resize",
    label: { en: "Top-left corner", bn: "বাম উপরের কোণ" },
  },
  {
    id: "ne",
    position: "-top-1.5 -right-1.5",
    cursor: "cursor-nesw-resize",
    label: { en: "Top-right corner", bn: "ডান উপরের কোণ" },
  },
  {
    id: "se",
    position: "-bottom-1.5 -right-1.5",
    cursor: "cursor-nwse-resize",
    label: { en: "Bottom-right corner", bn: "ডান নিচের কোণ" },
  },
  {
    id: "sw",
    position: "-bottom-1.5 -left-1.5",
    cursor: "cursor-nesw-resize",
    label: { en: "Bottom-left corner", bn: "বাম নিচের কোণ" },
  },
]

const DIM_STYLE = "0 0 0 2px rgb(255 255 255 / 0.9), 0 0 0 9999px rgb(0 0 0 / 0.55)"

function arrowDelta(key: string): { dx: number; dy: number } | null {
  switch (key) {
    case "ArrowLeft":
      return { dx: -1, dy: 0 }
    case "ArrowRight":
      return { dx: 1, dy: 0 }
    case "ArrowUp":
      return { dx: 0, dy: -1 }
    case "ArrowDown":
      return { dx: 0, dy: 1 }
    default:
      return null
  }
}

export function PhotoStage({
  source,
  crop,
  aspect,
  busy,
  onCropChange,
}: PhotoStageProps) {
  const { t, language } = useTranslations()
  const [containerRef, containerSize] = useElementSize<HTMLDivElement>()
  const frameRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const finishDrag = useRef<(() => void) | null>(null)

  useEffect(() => () => finishDrag.current?.(), [])

  const frame: FrameSize | null = useMemo(() => {
    if (containerSize.width < 1 || containerSize.height < 1) return null
    return fitWithin(
      { width: source.width, height: source.height },
      containerSize
    )
  }, [source, containerSize])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !frame) return

    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.max(1, Math.round(frame.width * ratio))
    canvas.height = Math.max(1, Math.round(frame.height * ratio))
    canvas.style.width = `${frame.width}px`
    canvas.style.height = `${frame.height}px`

    const context = canvas.getContext("2d")
    if (!context) return
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = "high"
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(source, 0, 0, canvas.width, canvas.height)
  }, [source, frame])

  /** One source-pixel step, scaled so a key press always moves visibly. */
  const stepScale = useMemo(() => {
    if (!frame) return 1
    return Math.max(
      1,
      Math.round(source.width / frame.width),
      Math.round(source.height / frame.height)
    )
  }, [source, frame])

  const nudge = useCallback(
    (handle: CropHandle, dx: number, dy: number) => {
      if (busy || !frame) return
      onCropChange(applyCropDrag(crop, handle, dx, dy, source, aspect))
    },
    [busy, crop, frame, source, aspect, onCropChange]
  )

  const startDrag = useCallback(
    (handle: CropHandle) =>
      (event: ReactPointerEvent<HTMLElement>) => {
        if (busy || event.button !== 0 || !frame) return
        const bounds = frameRef.current?.getBoundingClientRect()
        if (!bounds || bounds.width < 1 || bounds.height < 1) return

        event.preventDefault()
        const scaleX = source.width / bounds.width
        const scaleY = source.height / bounds.height
        const originX = event.clientX
        const originY = event.clientY
        const pointerId = event.pointerId
        const startCrop = crop

        const handleMove = (moveEvent: PointerEvent) => {
          if (moveEvent.pointerId !== pointerId) return
          onCropChange(
            applyCropDrag(
              startCrop,
              handle,
              (moveEvent.clientX - originX) * scaleX,
              (moveEvent.clientY - originY) * scaleY,
              source,
              aspect
            )
          )
        }
        const handleEnd = (endEvent?: PointerEvent) => {
          if (endEvent && endEvent.pointerId !== pointerId) return
          window.removeEventListener("pointermove", handleMove)
          window.removeEventListener("pointerup", handleEnd)
          window.removeEventListener("pointercancel", handleEnd)
          finishDrag.current = null
        }

        finishDrag.current?.()
        finishDrag.current = handleEnd
        window.addEventListener("pointermove", handleMove)
        window.addEventListener("pointerup", handleEnd)
        window.addEventListener("pointercancel", handleEnd)
      },
    [busy, crop, frame, source, aspect, onCropChange]
  )

  const handleMoveKey = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      const delta = arrowDelta(event.key)
      if (!delta) return
      event.preventDefault()
      nudge("move", delta.dx * stepScale, delta.dy * stepScale)
    },
    [nudge, stepScale]
  )

  const handleResizeKey = useCallback(
    (handle: CornerHandle) =>
      (event: ReactKeyboardEvent<HTMLButtonElement>) => {
        const delta = arrowDelta(event.key)
        if (!delta) return
        event.preventDefault()
        nudge(handle, delta.dx * stepScale, delta.dy * stepScale)
      },
    [nudge, stepScale]
  )

  const percent = frame ? cropToPercent(crop, source) : null
  const positionStyle = percent
    ? {
        left: `${percent.left}%`,
        top: `${percent.top}%`,
        width: `${percent.width}%`,
        height: `${percent.height}%`,
      }
    : null

  return (
    <div className="rounded-xl border border-border bg-muted/40 p-3">
      <div
        ref={containerRef}
        className="relative flex min-h-[240px] items-center justify-center overflow-hidden sm:min-h-[320px]"
      >
        {frame && positionStyle && (
          <div
            ref={frameRef}
            className="relative overflow-hidden rounded-sm shadow-[var(--shadow-card)]"
            style={{ width: frame.width, height: frame.height, touchAction: "none" }}
          >
            <canvas ref={canvasRef} className="block" />

            <div
              aria-hidden
              className="pointer-events-none absolute"
              style={{ ...positionStyle, boxShadow: DIM_STYLE }}
            >              <span className="absolute top-1/3 right-0 left-0 h-px bg-white/40" />
              <span className="absolute top-2/3 right-0 left-0 h-px bg-white/40" />
              <span className="absolute top-0 bottom-0 left-1/3 w-px bg-white/40" />
              <span className="absolute top-0 bottom-0 left-2/3 w-px bg-white/40" />
            </div>

            <div
              role="group"
              tabIndex={0}
              aria-label={t("photoMaker.cropRegion")}
              aria-disabled={busy}
              onPointerDown={startDrag("move")}
              onKeyDown={handleMoveKey}
              className="absolute cursor-move outline-offset-[-3px] select-none"
              style={{ ...positionStyle, touchAction: "none" }}
            />

            <div
              className="pointer-events-none absolute"
              style={positionStyle}
            >
              {CORNER_HANDLES.map((handle) => (
                <button
                  key={handle.id}
                  type="button"
                  tabIndex={busy ? -1 : 0}
                  aria-label={handle.label[language]}
                  onPointerDown={startDrag(handle.id)}
                  onKeyDown={handleResizeKey(handle.id)}
                  className={[
                    "absolute size-3.5 rounded-full border-2 border-primary bg-white",
                    "pointer-events-auto shadow-sm focus-visible:ring-3 focus-visible:ring-ring/60",
                    handle.position,
                    handle.cursor,
                    busy ? "opacity-50" : "",
                  ].join(" ")}
                  style={{ touchAction: "none" }}
                />
              ))}
            </div>
          </div>
        )}

        {!frame && (
          <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
        )}
      </div>
    </div>
  )
}

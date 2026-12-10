"use client"

import { useEffect, useRef, useState } from "react"

type KoiPondSceneProps = {
  resolvedTheme: string | undefined
  visible: boolean
}

export function KoiPondScene({ resolvedTheme, visible }: KoiPondSceneProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const pointerFrame = useRef(0)
  const latestPointer = useRef<{ kind: "pointermove" | "pointerdown"; nx: number; ny: number } | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!ready || resolvedTheme === undefined) return
    frame.current?.contentWindow?.postMessage(
      { type: "prepza-koi-state", dark: resolvedTheme === "dark", visible },
      "*"
    )
  }, [ready, resolvedTheme, visible])

  useEffect(() => {
    if (!ready) return
    const target = frame.current?.parentElement
    if (!target) return
    const pointerTarget = target

    function sendPointer(kind: "pointermove" | "pointerdown", nx: number, ny: number) {
      frame.current?.contentWindow?.postMessage(
        { type: "prepza-koi-pointer", kind, nx, ny },
        "*"
      )
    }

    function getNormalizedPoint(event: PointerEvent) {
      const bounds = pointerTarget.getBoundingClientRect()
      if (bounds.width === 0 || bounds.height === 0) return null
      return {
        nx: Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width)),
        ny: Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height)),
      }
    }

    function handlePointerMove(event: PointerEvent) {
      const point = getNormalizedPoint(event)
      if (!point) return
      latestPointer.current = {
        kind: "pointermove",
        ...point,
      }
      if (pointerFrame.current !== 0) return
      pointerFrame.current = window.requestAnimationFrame(() => {
        pointerFrame.current = 0
        const pointer = latestPointer.current
        if (pointer) sendPointer(pointer.kind, pointer.nx, pointer.ny)
      })
    }

    function handlePointerDown(event: PointerEvent) {
      const point = getNormalizedPoint(event)
      if (point) sendPointer("pointerdown", point.nx, point.ny)
    }

    function handlePointerLeave() {
      frame.current?.contentWindow?.postMessage({ type: "prepza-koi-pointer", kind: "pointerleave" }, "*")
    }

    pointerTarget.addEventListener("pointermove", handlePointerMove)
    pointerTarget.addEventListener("pointerdown", handlePointerDown)
    pointerTarget.addEventListener("pointerleave", handlePointerLeave)
    return () => {
      pointerTarget.removeEventListener("pointermove", handlePointerMove)
      pointerTarget.removeEventListener("pointerdown", handlePointerDown)
      pointerTarget.removeEventListener("pointerleave", handlePointerLeave)
      if (pointerFrame.current !== 0) window.cancelAnimationFrame(pointerFrame.current)
      pointerFrame.current = 0
    }
  }, [ready])

  return (
    <iframe
      ref={frame}
      src="/koi-pond-scene.html"
      title="Animated koi pond background"
      aria-hidden="true"
      tabIndex={-1}
      sandbox="allow-scripts"
      loading="eager"
      onLoad={() => setReady(true)}
      className="absolute inset-0 size-full border-0 [pointer-events:none]"
    />
  )
}

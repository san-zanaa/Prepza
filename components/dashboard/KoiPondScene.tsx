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

  /**
   * Reports scroll progress so the pond scene can drift its camera, giving
   * the feel of travelling through one continuous environment.
   */
  useEffect(() => {
    if (!ready) return
    let frameId = 0

    function send() {
      frameId = 0
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / max))
      frame.current?.contentWindow?.postMessage(
        { type: "prepza-koi-camera", progress },
        "*"
      )
    }

    function schedule() {
      if (frameId !== 0) return
      frameId = window.requestAnimationFrame(send)
    }

    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule, { passive: true })
    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      if (frameId !== 0) window.cancelAnimationFrame(frameId)
    }
  }, [ready])

  /**
   * Pointer events are captured on `window` rather than on the layer that
   * hosts the frame: the layer is `pointer-events: none`, so it never
   * receives events itself, while every interaction above it still bubbles
   * up to the window. Coordinates are remapped into the frame's own space
   * so the koi react to the cursor wherever the user is on the page.
   */
  useEffect(() => {
    if (!ready) return

    function sendPointer(kind: "pointermove" | "pointerdown", nx: number, ny: number) {
      frame.current?.contentWindow?.postMessage(
        { type: "prepza-koi-pointer", kind, nx, ny },
        "*"
      )
    }

    function getNormalizedPoint(event: PointerEvent) {
      const bounds = frame.current?.getBoundingClientRect()
      if (!bounds || bounds.width === 0 || bounds.height === 0) return null
      return {
        nx: Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width)),
        ny: Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height)),
      }
    }

    function handlePointerMove(event: PointerEvent) {
      const point = getNormalizedPoint(event)
      if (!point) return
      latestPointer.current = { kind: "pointermove", ...point }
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

    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    window.addEventListener("pointerdown", handlePointerDown, { passive: true })
    window.addEventListener("blur", handlePointerLeave)
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerdown", handlePointerDown)
      window.removeEventListener("blur", handlePointerLeave)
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

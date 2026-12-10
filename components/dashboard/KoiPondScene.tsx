"use client"

import { useEffect, useRef } from "react"

type KoiPondSceneProps = {
  resolvedTheme: string | undefined
  visible: boolean
}

export function KoiPondScene({ resolvedTheme, visible }: KoiPondSceneProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const pointerFrame = useRef(0)
  const latestPointer = useRef<{ kind: "pointermove" | "pointerdown"; nx: number; ny: number } | null>(null)
  const latestState = useRef<{ dark: boolean | undefined; visible: boolean }>({
    dark: resolvedTheme === undefined ? undefined : resolvedTheme === "dark",
    visible,
  })

  useEffect(() => {
    latestState.current = {
      dark: resolvedTheme === undefined ? undefined : resolvedTheme === "dark",
      visible,
    }
    if (latestState.current.dark === undefined) return
    frame.current?.contentWindow?.postMessage(
      { type: "prepza-koi-state", ...latestState.current },
      "*"
    )
  }, [resolvedTheme, visible])

  useEffect(() => {
    const pointerTarget = frame.current?.parentElement
    if (!pointerTarget) return
    const target = pointerTarget

    function sendCameraProgress() {
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / max))
      frame.current?.contentWindow?.postMessage(
        { type: "prepza-koi-camera", progress },
        "*"
      )
    }

    let cameraFrame = 0
    function scheduleCameraProgress() {
      if (cameraFrame !== 0) return
      cameraFrame = window.requestAnimationFrame(() => {
        cameraFrame = 0
        sendCameraProgress()
      })
    }

    function handleReady(event: MessageEvent) {
      if (
        event.source !== frame.current?.contentWindow ||
        event.data?.type !== "prepza-koi-ready"
      ) return
      const state = latestState.current
      if (state.dark !== undefined) {
        frame.current?.contentWindow?.postMessage(
          { type: "prepza-koi-state", ...state },
          "*"
        )
      }
      scheduleCameraProgress()
    }

    function sendPointer(kind: "pointermove" | "pointerdown", nx: number, ny: number) {
      frame.current?.contentWindow?.postMessage(
        { type: "prepza-koi-pointer", kind, nx, ny },
        "*"
      )
    }

    function getNormalizedPoint(event: PointerEvent) {
      const bounds = target.getBoundingClientRect()
      if (bounds.width === 0 || bounds.height === 0) return null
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
      frame.current?.contentWindow?.postMessage(
        { type: "prepza-koi-pointer", kind: "pointerleave" },
        "*"
      )
    }

    target.addEventListener("pointermove", handlePointerMove)
    target.addEventListener("pointerdown", handlePointerDown)
    target.addEventListener("pointerleave", handlePointerLeave)
    window.addEventListener("message", handleReady)
    window.addEventListener("scroll", scheduleCameraProgress, { passive: true })
    window.addEventListener("resize", scheduleCameraProgress, { passive: true })
    scheduleCameraProgress()

    return () => {
      target.removeEventListener("pointermove", handlePointerMove)
      target.removeEventListener("pointerdown", handlePointerDown)
      target.removeEventListener("pointerleave", handlePointerLeave)
      window.removeEventListener("message", handleReady)
      window.removeEventListener("scroll", scheduleCameraProgress)
      window.removeEventListener("resize", scheduleCameraProgress)
      if (pointerFrame.current !== 0) window.cancelAnimationFrame(pointerFrame.current)
      if (cameraFrame !== 0) window.cancelAnimationFrame(cameraFrame)
      pointerFrame.current = 0
      cameraFrame = 0
    }
  }, [])

  return (
    <iframe
      ref={frame}
      src="/koi-pond-scene.html"
      title="Animated koi pond background"
      aria-hidden="true"
      tabIndex={-1}
      sandbox="allow-scripts"
      loading="eager"
      className="absolute inset-0 size-full border-0 [pointer-events:none]"
    />
  )
}

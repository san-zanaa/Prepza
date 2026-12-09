"use client"

import { useEffect, useRef, useState } from "react"

type KoiPondSceneProps = {
  dark: boolean
  visible: boolean
}

export function KoiPondScene({ dark, visible }: KoiPondSceneProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const pointerFrame = useRef(0)
  const latestPointer = useRef<{ kind: "pointermove" | "pointerdown"; x: number; y: number } | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!ready) return
    frame.current?.contentWindow?.postMessage(
      { type: "prepza-koi-state", dark, visible },
      "*"
    )
  }, [dark, ready, visible])

  useEffect(() => {
    if (!ready) return
    const target = frame.current?.parentElement
    if (!target) return
    const pointerTarget = target

    function sendPointer(kind: "pointermove" | "pointerdown", x: number, y: number) {
      frame.current?.contentWindow?.postMessage(
        { type: "prepza-koi-pointer", kind, x, y },
        "*"
      )
    }

    function handlePointerMove(event: PointerEvent) {
      const bounds = pointerTarget.getBoundingClientRect()
      const view = frame.current?.contentWindow
      if (!view || bounds.width === 0 || bounds.height === 0) return
      latestPointer.current = {
        kind: "pointermove",
        x: (event.clientX - bounds.left) * view.innerWidth / bounds.width,
        y: (event.clientY - bounds.top) * view.innerHeight / bounds.height,
      }
      if (pointerFrame.current !== 0) return
      pointerFrame.current = window.requestAnimationFrame(() => {
        pointerFrame.current = 0
        const pointer = latestPointer.current
        if (pointer) sendPointer(pointer.kind, pointer.x, pointer.y)
      })
    }

    function handlePointerDown(event: PointerEvent) {
      const bounds = pointerTarget.getBoundingClientRect()
      const view = frame.current?.contentWindow
      if (!view || bounds.width === 0 || bounds.height === 0) return
      sendPointer(
        "pointerdown",
        (event.clientX - bounds.left) * view.innerWidth / bounds.width,
        (event.clientY - bounds.top) * view.innerHeight / bounds.height
      )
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

"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import type {
  CSSProperties,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react"

type LiquidGlassProps = {
  as?: "header" | "div"
  className?: string
  children: ReactNode
}

type ChromiumNavigator = Navigator & {
  userAgentData?: {
    brands?: Array<{ brand: string }>
  }
}

const BEVEL_WIDTH = 12
const CORNER_RADIUS = 22

function smoothstep(value: number) {
  const clamped = Math.min(1, Math.max(0, value))
  return clamped * clamped * (3 - 2 * clamped)
}

function createDisplacementMap(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.ceil(width))
  canvas.height = Math.max(1, Math.ceil(height))

  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) return null

  const image = context.createImageData(canvas.width, canvas.height)
  const pixels = image.data
  const radius = Math.min(CORNER_RADIUS, canvas.width / 2, canvas.height / 2)
  const bevel = Math.min(BEVEL_WIDTH, radius)

  for (let offset = 0; offset < pixels.length; offset += 4) {
    pixels[offset] = 128
    pixels[offset + 1] = 128
    pixels[offset + 2] = 128
    pixels[offset + 3] = 255
  }

  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const px = x + 0.5
      const py = y + 0.5
      let outwardX = 0
      let outwardY = 0
      let distance = 0
      let inside = true

      const nearLeft = px < radius
      const nearRight = px > canvas.width - radius
      const nearTop = py < radius
      const nearBottom = py > canvas.height - radius

      if ((nearLeft || nearRight) && (nearTop || nearBottom)) {
        const centerX = nearLeft ? radius : canvas.width - radius
        const centerY = nearTop ? radius : canvas.height - radius
        const dx = px - centerX
        const dy = py - centerY
        const radialDistance = Math.hypot(dx, dy)
        inside = radialDistance <= radius
        distance = radius - radialDistance
        if (radialDistance > 0) {
          outwardX = dx / radialDistance
          outwardY = dy / radialDistance
        }
      } else {
        distance = px
        outwardX = -1
        outwardY = 0
        if (canvas.width - px < distance) {
          distance = canvas.width - px
          outwardX = 1
          outwardY = 0
        }
        if (py < distance) {
          distance = py
          outwardX = 0
          outwardY = -1
        }
        if (canvas.height - py < distance) {
          distance = canvas.height - py
          outwardX = 0
          outwardY = 1
        }
      }

      const offset = (y * canvas.width + x) * 4
      if (!inside || distance >= bevel) continue
      const falloff = 1 - smoothstep(distance / bevel)
      const inwardX = -outwardX * falloff
      const inwardY = -outwardY * falloff
      pixels[offset] = Math.round(128 + inwardX * 127)
      pixels[offset + 1] = Math.round(128 + inwardY * 127)
    }
  }

  context.putImageData(image, 0, 0)
  return canvas.toDataURL("image/png")
}

export function LiquidGlass({
  as = "div",
  className,
  children,
}: LiquidGlassProps) {
  const id = useId().replaceAll(":", "")
  const elementRef = useRef<HTMLElement | null>(null)
  const animationFrame = useRef<number | null>(null)
  const latestPointer = useRef({ x: 0, y: 0 })
  const [chromium, setChromium] = useState(false)
  const [mapUrl, setMapUrl] = useState<string | null>(null)
  const setElementRef = useCallback((element: HTMLElement | null) => {
    elementRef.current = element
  }, [])

  useEffect(() => {
    const brands = (navigator as ChromiumNavigator).userAgentData?.brands
    const isChromium = Boolean(brands?.some(({ brand }) => /chromium/i.test(brand)))
    const element = elementRef.current
    if (!isChromium || !element || typeof ResizeObserver === "undefined") return

    setChromium(true)
    let resizeTimer: number | undefined
    const originalInlinePosition = element.style.position
    const addedPositioning = window.getComputedStyle(element).position === "static"
    if (addedPositioning) element.style.position = "relative"

    const updateMap = () => {
      try {
        const bounds = element.getBoundingClientRect()
        if (bounds.width <= 0 || bounds.height <= 0) return
        setMapUrl(createDisplacementMap(bounds.width, bounds.height))
      } catch {
        setMapUrl(null)
      }
    }

    const observer = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(updateMap, 150)
    })
    observer.observe(element)
    updateMap()

    return () => {
      observer.disconnect()
      window.clearTimeout(resizeTimer)
      if (addedPositioning) element.style.position = originalInlinePosition
    }
  }, [])

  useEffect(
    () => () => {
      if (animationFrame.current !== null) {
        window.cancelAnimationFrame(animationFrame.current)
      }
    },
    []
  )

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const element = elementRef.current
    if (!element) return
    latestPointer.current = { x: event.clientX, y: event.clientY }
    if (animationFrame.current !== null) return

    animationFrame.current = window.requestAnimationFrame(() => {
      animationFrame.current = null
      const bounds = element.getBoundingClientRect()
      element.style.setProperty("--mx", `${latestPointer.current.x - bounds.left}px`)
      element.style.setProperty("--my", `${latestPointer.current.y - bounds.top}px`)
      element.dataset.glassSheen = "on"
    })
  }

  function handlePointerLeave() {
    const element = elementRef.current
    if (animationFrame.current !== null) {
      window.cancelAnimationFrame(animationFrame.current)
      animationFrame.current = null
    }
    if (element) delete element.dataset.glassSheen
  }

  const glassStyle = mapUrl
    ? ({ "--glass-refract": `url(#${id})` } as CSSProperties)
    : undefined
  const content = (
    <>
      <svg
        className="liquid-glass-filter-defs"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter
            id={id}
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={mapUrl ?? undefined}
              x="0"
              y="0"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="displacementMap"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="displacementMap"
              scale="22"
              xChannelSelector="R"
              yChannelSelector="G"
              result="redShift"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="displacementMap"
              scale="26"
              xChannelSelector="R"
              yChannelSelector="G"
              result="greenShift"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="displacementMap"
              scale="30"
              xChannelSelector="R"
              yChannelSelector="G"
              result="blueShift"
            />
            <feColorMatrix
              in="redShift"
              type="matrix"
              values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"
              result="redOnly"
            />
            <feColorMatrix
              in="greenShift"
              type="matrix"
              values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0"
              result="greenOnly"
            />
            <feColorMatrix
              in="blueShift"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0"
              result="blueOnly"
            />
            <feBlend
              in="redOnly"
              in2="greenOnly"
              mode="screen"
              result="redGreen"
            />
            <feBlend in="redGreen" in2="blueOnly" mode="screen" />
          </filter>
        </defs>
      </svg>
      {children}
    </>
  )

  const sharedProps = {
    ref: setElementRef,
    className,
    style: glassStyle,
    "data-glass-refraction": chromium && mapUrl ? "on" : undefined,
    onPointerMove: handlePointerMove,
    onPointerLeave: handlePointerLeave,
  }

  return as === "header" ? (
    <header {...sharedProps}>{content}</header>
  ) : (
    <div {...sharedProps}>{content}</div>
  )
}

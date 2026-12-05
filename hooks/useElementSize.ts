"use client"

import { useCallback, useEffect, useRef, useState, type RefObject } from "react"

export interface ElementSize {
  width: number
  height: number
}

/**
 * Measures an element with a `ResizeObserver`, starting at `0 × 0` until the
 * first observation so server rendering never reads layout.
 */
export function useElementSize<T extends HTMLElement>(): [
  RefObject<T | null>,
  ElementSize,
] {
  const ref = useRef<T | null>(null)
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 })

  const measure = useCallback(() => {
    const element = ref.current
    if (!element) return
    const width = element.clientWidth
    const height = element.clientHeight
    setSize((current) =>
      current.width === width && current.height === height
        ? current
        : { width, height }
    )
  }, [])

  useEffect(() => {
    const element = ref.current
    if (!element) return

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [measure])

  return [ref, size]
}

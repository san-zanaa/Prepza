"use client"

import { useEffect, useState } from "react"

const TOP_RESET_DISTANCE = 24
const DIRECTION_THRESHOLD = 18

/** Returns true while the page is scrolling down, with a small jitter buffer. */
export function useScrollDirectionCompact() {
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    let lastScrollY = window.scrollY
    let accumulatedDelta = 0
    let lastDirection = 0
    let frame = 0

    function updateFromScroll() {
      frame = 0
      const currentScrollY = Math.max(0, window.scrollY)

      if (currentScrollY <= TOP_RESET_DISTANCE) {
        accumulatedDelta = 0
        lastDirection = 0
        setCompact((previous) => (previous ? false : previous))
        lastScrollY = currentScrollY
        return
      }

      const delta = currentScrollY - lastScrollY
      lastScrollY = currentScrollY

      if (delta === 0) return

      const direction = Math.sign(delta)
      if (direction !== lastDirection) accumulatedDelta = delta
      else accumulatedDelta += delta
      lastDirection = direction

      if (Math.abs(accumulatedDelta) < DIRECTION_THRESHOLD) return

      const nextCompact = direction > 0
      setCompact((previous) => (previous === nextCompact ? previous : nextCompact))
      accumulatedDelta = 0
    }

    function handleScroll() {
      if (frame === 0) frame = window.requestAnimationFrame(updateFromScroll)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", handleScroll)
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [])

  return compact
}

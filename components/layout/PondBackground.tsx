"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"

import { KoiPondScene } from "@/components/dashboard/KoiPondScene"

/**
 * One shared koi pond backdrop for the whole application.
 *
 * It is mounted once from the root layout, so the pond stays continuous
 * across navigation instead of being re-created (and re-rendered) per page.
 * The layer is fixed, sits behind every piece of content and never accepts
 * pointer events — the scene listens to the window instead, so clicks,
 * scrolling, forms and navigation are unaffected.
 */
export function PondBackground() {
  const { resolvedTheme } = useTheme()
  const [pageVisible, setPageVisible] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    function handleVisibilityChange() {
      setPageVisible(!document.hidden)
    }
    handleVisibilityChange()
    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange)
  }, [])

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    function handlePreferenceChange() {
      setReducedMotion(preference.matches)
    }
    handlePreferenceChange()
    preference.addEventListener("change", handlePreferenceChange)
    return () => preference.removeEventListener("change", handlePreferenceChange)
  }, [])

  return (
    <div className="pond-background" aria-hidden="true">
      <KoiPondScene
        resolvedTheme={resolvedTheme}
        visible={pageVisible && !reducedMotion}
      />
      <div className="pond-veil" />
    </div>
  )
}

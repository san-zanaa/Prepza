"use client"

import { useEffect } from "react"

/** Adds a brief, indeterminate pressed/loading state to every native download link. */
export function DownloadProgressManager() {
  useEffect(() => {
    function handleDownload(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof Element)) return
      const link = target.closest<HTMLAnchorElement>("a[download]")
      if (!link) return

      if (link.dataset.prepzaDownloadState === "loading" || link.dataset.prepzaDownloadState === "started") {
        event.preventDefault()
        return
      }

      link.dataset.prepzaDownloadState = "loading"
      link.setAttribute("aria-busy", "true")
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        link.animate(
          [
            { transform: "scale(1)", offset: 0 },
            { transform: "scale(.97)", offset: 0.22 },
            { transform: "scale(1.025)", offset: 0.58 },
            { transform: "scale(1)", offset: 1 },
          ],
          { duration: 420, easing: "cubic-bezier(.4, 0, .2, 1)" }
        )
      }

      window.setTimeout(() => {
        if (event.defaultPrevented) {
          link.dataset.prepzaDownloadState = "error"
        } else {
          link.dataset.prepzaDownloadState = "started"
        }
        link.removeAttribute("aria-busy")
      }, 120)
      window.setTimeout(() => {
        delete link.dataset.prepzaDownloadState
      }, 900)
    }

    document.addEventListener("click", handleDownload, true)
    return () => document.removeEventListener("click", handleDownload, true)
  }, [])

  return null
}

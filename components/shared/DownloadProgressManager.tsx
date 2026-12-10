"use client"

import { useEffect } from "react"

const SPRING_DURATION = 0.8

function getMetalForgeSpringFrames() {
  const damping = 0.36
  const period = 0.4
  const stiffness = (2 * Math.PI / period) ** 2
  const friction = 4 * Math.PI * (1 - damping) / period
  const step = 1 / 480
  const frames: Keyframe[] = []
  let position = 0
  let velocity = 0
  const count = Math.ceil(SPRING_DURATION * 60)

  for (let frame = 0; frame <= count; frame++) {
    const t = frame / 60
    frames.push({
      offset: t / SPRING_DURATION,
      transform: `scale(${(0.97 + 0.03 * position).toFixed(4)})`,
    })
    for (let substep = 0; substep < 8; substep++) {
      const acceleration = -stiffness * (position - 1) - friction * velocity
      velocity += acceleration * step
      position += velocity * step
    }
  }

  return frames
}

/** Replays the MetalForge spring/press interaction on native download controls. */
export function DownloadProgressManager() {
  useEffect(() => {
    const timers = new Set<number>()
    const springFrames = getMetalForgeSpringFrames()

    function later(callback: () => void, delay: number) {
      const timer = window.setTimeout(() => {
        timers.delete(timer)
        callback()
      }, delay)
      timers.add(timer)
    }

    function isDownloadButton(button: HTMLButtonElement) {
      return Boolean(
        button.querySelector("svg.lucide-download") ||
        /\bdownload\b/i.test(button.textContent ?? "")
      )
    }

    function alertText(element: HTMLElement) {
      const scope = element.closest("main") ?? element.closest("section") ?? document
      return [...scope.querySelectorAll<HTMLElement>('[role="alert"]')]
        .map((alert) => alert.textContent?.trim() ?? "")
        .filter(Boolean)
        .join("\n")
    }

    function animatePress(element: HTMLElement) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
      element.animate(springFrames, { duration: SPRING_DURATION * 1000, easing: "linear" })
    }

    function handleDownload(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof Element)) return
      const link = target.closest<HTMLAnchorElement>("a[download]")
      const button = target.closest<HTMLButtonElement>("button")
      const element = link ?? (button && isDownloadButton(button) ? button : null)
      if (!element) return

      if (element.dataset.prepzaDownloadState === "loading" || element.dataset.prepzaDownloadState === "started") {
        event.preventDefault()
        event.stopImmediatePropagation()
        return
      }

      const initialAlerts = alertText(element)
      element.dataset.prepzaDownloadState = "loading"
      element.setAttribute("aria-busy", "true")
      animatePress(element)

      const finish = () => {
        if (event.defaultPrevented || alertText(element) !== initialAlerts) {
          element.dataset.prepzaDownloadState = "error"
        } else {
          element.dataset.prepzaDownloadState = "started"
        }
        element.removeAttribute("aria-busy")
        later(() => delete element.dataset.prepzaDownloadState, 900)
      }

      const waitForPreparation = () => {
        if (element.dataset.prepzaDownloadState !== "loading") return
        if (button?.disabled) {
          later(waitForPreparation, 80)
          return
        }
        finish()
      }
      later(waitForPreparation, 120)
    }

    document.addEventListener("click", handleDownload, true)
    return () => {
      document.removeEventListener("click", handleDownload, true)
      timers.forEach((timer) => window.clearTimeout(timer))
      timers.clear()
    }
  }, [])

  return null
}

"use client"

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react"

import { Navbar } from "@/components/layout/Navbar"
import { usePreferences } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { tools } from "@/data/tools"
import { useScrollDirectionCompact } from "@/hooks/useScrollDirection"
import type { SessionUser } from "@/types"

type HomeHeroTransitionProps = {
  user: SessionUser | null
  children: ReactNode
}

function useHeroProgress(
  stage: RefObject<HTMLDivElement | null>,
  sticky: RefObject<HTMLDivElement | null>,
  setNavbarFloating: (floating: boolean) => void
) {
  useEffect(() => {
    let frame = 0
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    )

    function updateProgress() {
      frame = 0
      const stageElement = stage.current
      const stickyElement = sticky.current
      if (!stageElement || !stickyElement) return
      const distance = Math.max(
        1,
        stageElement.offsetHeight - stickyElement.offsetHeight
      )
      const scrollProgress = Math.min(
        1,
        Math.max(0, -stageElement.getBoundingClientRect().top / distance)
      )
      setNavbarFloating(scrollProgress >= 0.56)
      const progress = motionPreference.matches ? 0 : scrollProgress
      document.documentElement.style.setProperty(
        "--pond-veil-opacity",
        String(scrollProgress)
      )
      stageElement.style.setProperty("--hero-clip", `${progress * 100}%`)
      stageElement.style.setProperty(
        "--hero-scale",
        String(1 - progress * 0.035)
      )
      stageElement.style.setProperty(
        "--hero-copy-opacity",
        String(Math.max(0, 1 - progress * 1.45))
      )
      stageElement.style.setProperty("--hero-copy-shift", `${progress * -28}px`)
      stageElement.style.setProperty(
        "--hero-copy-scale",
        String(1 - progress * 0.045)
      )
    }

    function scheduleUpdate() {
      if (frame === 0) frame = window.requestAnimationFrame(updateProgress)
    }

    updateProgress()
    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate, { passive: true })
    motionPreference.addEventListener("change", scheduleUpdate)
    return () => {
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      motionPreference.removeEventListener("change", scheduleUpdate)
      document.documentElement.style.removeProperty("--pond-veil-opacity")
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [stage, sticky, setNavbarFloating])
}

export function HomeHeroTransition({
  user,
  children,
}: HomeHeroTransitionProps) {
  const { t, language } = usePreferences()
  const stage = useRef<HTMLDivElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const [navbarFloating, setNavbarFloating] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const compact = useScrollDirectionCompact()

  useHeroProgress(stage, sticky, setNavbarFloating)

  function browseTools(event: MouseEvent<HTMLAnchorElement>) {
    const section = document.getElementById("tools")
    if (!section) return
    event.preventDefault()
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    window.history.pushState(null, "", "#tools")
    section.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    })
  }

  const description = t("homeHero.description").replace(
    "{count}",
    localizeNumber(Math.min(tools.length, 100), language)
  )

  return (
    <div className="home-experience">
      <Navbar
        user={user}
        mode="home"
        mobileOpen={mobileMenuOpen}
        onOpenMenu={() => setMobileMenuOpen((open) => !open)}
        onCloseMenu={() => setMobileMenuOpen(false)}
        floating={navbarFloating}
        compact={compact}
      />
      <div ref={stage} className="home-hero-scroll-stage">
        <div ref={sticky} className="home-hero-sticky">
          <div className="home-hero-scene">
            <section
              className="home-hero-copy"
              aria-labelledby="home-hero-title"
            >
              <h1 id="home-hero-title" className="home-hero-title">
                <span className="home-hero-title-top">
                  {t("homeHero.titleTop")}
                </span>
                <span className="home-hero-title-bottom">
                  {t("homeHero.titleBottom")}
                </span>
              </h1>
              <p>{description}</p>
              <a href="#tools" onClick={browseTools} className="home-hero-cta">
                {t("homeHero.browse")}
              </a>
            </section>
            <div className="home-hero-scroll-hint" aria-hidden="true">
              <span>{t("homeHero.scroll")}</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <polyline points="19 12 12 19 5 12" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <section
        id="tools"
        className="home-dashboard-overlap"
        aria-label={t("homeHero.tools")}
      >
        <div className="mx-auto flex w-full max-w-[95rem] min-w-0 flex-col gap-8 px-3 py-6 sm:px-[2.5vw]">
          {children}
        </div>
      </section>
    </div>
  )
}

"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react"
import { Languages, LogOut, Menu, Moon, Sun, X } from "lucide-react"
import { useTheme } from "next-themes"

import { KoiPondScene } from "@/components/dashboard/KoiPondScene"
import { Button } from "@/components/ui/button"
import { usePreferences } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { tools } from "@/data/tools"
import { authClient } from "@/lib/auth-client"

type HomeHeroTransitionProps = {
  isSignedIn: boolean
  children: ReactNode
}

function useHeroProgress(
  stage: RefObject<HTMLDivElement | null>,
  sticky: RefObject<HTMLDivElement | null>,
  onSceneActive: (active: boolean) => void
) {
  useEffect(() => {
    let frame = 0
    let previousSceneActive: boolean | null = null
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")

    function updateProgress() {
      frame = 0
      const stageElement = stage.current
      const stickyElement = sticky.current
      if (!stageElement || !stickyElement) return
      const distance = Math.max(1, stageElement.offsetHeight - stickyElement.offsetHeight)
      const progress = motionPreference.matches
        ? 0
        : Math.min(1, Math.max(0, -stageElement.getBoundingClientRect().top / distance))
      const sceneActive = !motionPreference.matches && progress < 1
      if (sceneActive !== previousSceneActive) {
        onSceneActive(sceneActive)
        previousSceneActive = sceneActive
      }
      stageElement.style.setProperty("--hero-clip", `${progress * 100}%`)
      stageElement.style.setProperty("--hero-scale", String(1 - progress * 0.035))
      stageElement.style.setProperty("--hero-copy-opacity", String(Math.max(0, 1 - progress * 1.45)))
      stageElement.style.setProperty("--hero-copy-shift", `${progress * -28}px`)
      stageElement.style.setProperty("--hero-copy-scale", String(1 - progress * 0.045))
    }

    function scheduleUpdate() {
      if (frame === 0) frame = window.requestAnimationFrame(updateProgress)
    }

    scheduleUpdate()
    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate, { passive: true })
    motionPreference.addEventListener("change", scheduleUpdate)
    return () => {
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      motionPreference.removeEventListener("change", scheduleUpdate)
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [onSceneActive, stage, sticky])
}

function LandingNavbar({ isSignedIn }: { isSignedIn: boolean }) {
  const { t, language, setLanguage } = usePreferences()
  const { resolvedTheme, setTheme } = useTheme()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signOutError, setSignOutError] = useState(false)
  const [signOutPending, setSignOutPending] = useState(false)
  const isDark = resolvedTheme === "dark"

  function browseTools(event: MouseEvent<HTMLAnchorElement>) {
    const section = document.getElementById("tools")
    if (!section) return
    event.preventDefault()
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.history.pushState(null, "", "#tools")
    section.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" })
    setMenuOpen(false)
  }

  function toggleLanguage() {
    setLanguage(language === "en" ? "bn" : "en")
    setMenuOpen(false)
  }

  function toggleTheme() {
    setTheme(isDark ? "light" : "dark")
  }

  async function signOut() {
    if (signOutPending) return
    setSignOutPending(true)
    setSignOutError(false)
    try {
      const { error } = await authClient.signOut()
      if (error) {
        setSignOutError(true)
        return
      }
      setMenuOpen(false)
      router.refresh()
    } catch {
      setSignOutError(true)
    } finally {
      setSignOutPending(false)
    }
  }

  return (
    <header className="navbar home-landing-navbar absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 bg-transparent">
      <div className="flex-none">
        <Link href="/" aria-label="Prepza home" className="relative z-10 inline-flex h-12 w-36 items-center sm:w-44">
          <Image
            src="/brand/prepza-pond-logo.png"
            alt="Prepza"
            width={1536}
            height={514}
            priority
            className="h-10 w-auto max-w-full object-contain drop-shadow-[0_2px_12px_rgba(0,24,34,0.65)] sm:h-12"
          />
        </Link>
      </div>

      <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
        <a href="#tools" onClick={browseTools} className="hero-nav-link">{t("homeHero.tools")}</a>
        <Button type="button" variant="ghost" size="sm" onClick={toggleLanguage} aria-label={t("homeHero.language")} className="hero-glass-button">
          <Languages aria-hidden="true" />{language === "en" ? "বাংলা" : "EN"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={toggleTheme} aria-label={t("homeHero.theme")} className="hero-glass-button">
          {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}{t(isDark ? "homeHero.day" : "homeHero.night")}
        </Button>
        <Link href={isSignedIn ? "#tools" : "/sign-in"} onClick={isSignedIn ? browseTools : undefined} className="hero-nav-link hero-nav-pill">
          {t(isSignedIn ? "homeHero.dashboard" : "homeHero.signIn")}
        </Link>
        {isSignedIn && <Button type="button" variant="ghost" size="sm" onClick={() => void signOut()} disabled={signOutPending} aria-label={t("homeHero.signOut")} className="hero-glass-button">
          <LogOut aria-hidden="true" />{t("homeHero.signOut")}
        </Button>}
      </nav>

      <div className="flex items-center gap-1.5 md:hidden">
        <Button type="button" variant="ghost" size="icon-lg" onClick={toggleLanguage} aria-label={t("homeHero.language")} className="hero-glass-button">
          <Languages aria-hidden="true" />
        </Button>
        <Button type="button" variant="ghost" size="icon-lg" onClick={toggleTheme} aria-label={t("homeHero.theme")} className="hero-glass-button">
          {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </Button>
        <Button type="button" variant="ghost" size="icon-lg" onClick={() => setMenuOpen((open) => !open)} aria-label={t(menuOpen ? "homeHero.closeMenu" : "homeHero.openMenu")} aria-expanded={menuOpen} className="hero-glass-button">
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
        {menuOpen && <div className="hero-mobile-menu absolute top-[calc(100%-2px)] right-4 left-4 flex flex-col gap-1 rounded-2xl p-2 sm:left-auto sm:w-64">
          <a href="#tools" onClick={browseTools} className="hero-mobile-link">{t("homeHero.tools")}</a>
          <Link href={isSignedIn ? "#tools" : "/sign-in"} onClick={(event) => { if (isSignedIn) browseTools(event); else setMenuOpen(false) }} className="hero-mobile-link">
            {t(isSignedIn ? "homeHero.dashboard" : "homeHero.signIn")}
          </Link>
          {isSignedIn && <button type="button" onClick={() => void signOut()} disabled={signOutPending} className="hero-mobile-link disabled:opacity-60">
            <LogOut className="mr-2 size-4" aria-hidden="true" />{t("homeHero.signOut")}
          </button>}
        </div>}
      </div>
      {signOutError && <p role="alert" className="absolute top-full right-4 rounded-lg border border-white/30 bg-slate-950/80 px-3 py-2 text-sm text-white shadow-lg">{t("homeHero.signOutError")}</p>}
    </header>
  )
}

export function HomeHeroTransition({ isSignedIn, children }: HomeHeroTransitionProps) {
  const { t, language } = usePreferences()
  const { resolvedTheme } = useTheme()
  const stage = useRef<HTMLDivElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const [sceneVisible, setSceneVisible] = useState(true)
  const [sceneProgressActive, setSceneProgressActive] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)

  useHeroProgress(stage, sticky, setSceneProgressActive)

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePreference = () => setReducedMotion(preference.matches)
    updatePreference()
    preference.addEventListener("change", updatePreference)
    return () => preference.removeEventListener("change", updatePreference)
  }, [])

  useEffect(() => {
    const target = sticky.current
    if (!target || !("IntersectionObserver" in window)) return
    const observer = new IntersectionObserver(([entry]) => setSceneVisible(Boolean(entry?.isIntersecting)), { threshold: 0 })
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  function browseTools(event: MouseEvent<HTMLAnchorElement>) {
    const section = document.getElementById("tools")
    if (!section) return
    event.preventDefault()
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.history.pushState(null, "", "#tools")
    section.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" })
  }

  const description = t("homeHero.description").replace("{count}", localizeNumber(tools.length, language))

  return (
    <div className="home-experience">
      <div ref={stage} className="home-hero-scroll-stage">
        <div ref={sticky} className="home-hero-sticky">
          <div className="home-hero-scene">
            <KoiPondScene dark={resolvedTheme === "dark"} visible={sceneVisible && sceneProgressActive && !reducedMotion} />
            <div className="home-hero-scrim" aria-hidden="true" />
            <LandingNavbar isSignedIn={isSignedIn} />
            <section className="home-hero-copy" aria-labelledby="home-hero-title">
              <h1 id="home-hero-title" className="home-hero-title">
                <span className="home-hero-title-top">{t("homeHero.titleTop")}</span>
                <span className="home-hero-title-bottom">{t("homeHero.titleBottom")}</span>
              </h1>
              <p>{description}</p>
              <a href="#tools" onClick={browseTools} className="home-hero-cta">{t("homeHero.browse")}</a>
            </section>
            <div className="home-hero-scroll-hint" aria-hidden="true">
              <span>{t("homeHero.scroll")}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <polyline points="19 12 12 19 5 12" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <section id="tools" className="home-dashboard-overlap" aria-label={t("homeHero.tools")}>
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </section>
    </div>
  )
}

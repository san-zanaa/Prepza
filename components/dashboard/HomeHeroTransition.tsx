"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react"
import { LogOut, Menu, Moon, Sun, X } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { ToolSearch } from "@/components/dashboard/ToolSearch"
import { usePreferences } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { tools } from "@/data/tools"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { useScrollDirectionCompact } from "@/hooks/useScrollDirection"

type HomeHeroTransitionProps = {
  isSignedIn: boolean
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

function LandingNavbar({
  isSignedIn,
  floating,
  compact,
}: {
  isSignedIn: boolean
  floating: boolean
  compact: boolean
}) {
  const { t } = usePreferences()
  const { resolvedTheme, setTheme } = useTheme()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signOutError, setSignOutError] = useState(false)
  const [signOutPending, setSignOutPending] = useState(false)
  const isDark = resolvedTheme === "dark"
  const ThemeIcon = isDark ? Sun : Moon
  const themeLabel = t("homeHero.theme")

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
    <header
      className={cn(
        "navbar home-landing-navbar flex items-center justify-between bg-transparent",
        floating && "home-navbar-floating pond-navbar",
        compact && "home-navbar-compact"
      )}
    >
      <div className="flex h-10 flex-none items-center self-center">
        <Link
          href="/"
          aria-label="Prepza home"
          className="relative z-10 inline-flex h-10 w-auto items-center justify-start"
        >
          <Image
            src="/assets/logo.png"
            alt="Prepza"
            width={1536}
            height={514}
            priority
            className="h-8 w-auto max-w-full object-contain object-center sm:h-10"
          />
        </Link>
      </div>

      <nav
        aria-label="Primary"
        className={`hidden h-10 items-center md:flex ${compact ? "gap-0.5" : "gap-1"}`}
      >
        <Link href="/tools" className="hero-nav-link">
          {t("nav.dashboard")}
        </Link>
        <ToolSearch expandable className="home-search shrink-0" />
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          onClick={toggleTheme}
          aria-label={themeLabel}
          title={themeLabel}
          className="hero-glass-button"
        >
          <ThemeIcon aria-hidden="true" />
        </Button>
        {!isSignedIn && (
          <Link href="/sign-in" className="hero-nav-link hero-nav-pill">
            {t("homeHero.signIn")}
          </Link>
        )}
        {isSignedIn && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void signOut()}
            disabled={signOutPending}
            aria-label={t("homeHero.signOut")}
            className="hero-glass-button"
          >
            <LogOut aria-hidden="true" />
            {t("homeHero.signOut")}
          </Button>
        )}
      </nav>

      <div className="flex h-10 items-center gap-1.5 self-center md:hidden">
        <ToolSearch expandable className="home-search shrink-0" />
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          onClick={toggleTheme}
          aria-label={themeLabel}
          title={themeLabel}
          className="hero-glass-button"
        >
          <ThemeIcon aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={t(menuOpen ? "homeHero.closeMenu" : "homeHero.openMenu")}
          aria-expanded={menuOpen}
          className="hero-glass-button"
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
        {menuOpen && (
          <div className="hero-mobile-menu absolute top-[calc(100%-2px)] right-4 left-4 flex flex-col gap-1 rounded-2xl p-2 sm:left-auto sm:w-64">
            <Link
              href="/tools"
              onClick={() => setMenuOpen(false)}
              className="hero-mobile-link"
            >
              {t("nav.dashboard")}
            </Link>
            {!isSignedIn && (
              <Link
                href="/sign-in"
                onClick={() => setMenuOpen(false)}
                className="hero-mobile-link"
              >
                {t("homeHero.signIn")}
              </Link>
            )}
            {isSignedIn && (
              <button
                type="button"
                onClick={() => void signOut()}
                disabled={signOutPending}
                className="hero-mobile-link disabled:opacity-60"
              >
                <LogOut className="mr-2 size-4" aria-hidden="true" />
                {t("homeHero.signOut")}
              </button>
            )}
          </div>
        )}
      </div>
      {signOutError && (
        <p
          role="alert"
          className="absolute top-full right-4 rounded-lg border border-white/30 bg-slate-950/80 px-3 py-2 text-sm text-white shadow-lg"
        >
          {t("homeHero.signOutError")}
        </p>
      )}
    </header>
  )
}

export function HomeHeroTransition({
  isSignedIn,
  children,
}: HomeHeroTransitionProps) {
  const { t, language } = usePreferences()
  const stage = useRef<HTMLDivElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const [navbarFloating, setNavbarFloating] = useState(false)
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
      <LandingNavbar
        isSignedIn={isSignedIn}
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

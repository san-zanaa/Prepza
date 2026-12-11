"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTheme } from "next-themes"
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent as ReactMouseEvent,
} from "react"
import { ChevronDown, Loader2, LogOut, Menu, Moon, Sun, UserRound } from "lucide-react"

import { ToolSearch } from "@/components/dashboard/ToolSearch"
import { LiquidGlass } from "@/components/ui/LiquidGlass"
import { Button, buttonVariants } from "@/components/ui/button"
import { MenuItem, PopoverMenu } from "@/components/ui/popover-menu"
import { usePreferences } from "@/contexts/PreferencesContext"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import type { SessionUser } from "@/types"

type NavbarProps = {
  user: SessionUser | null
  mode?: "home" | "dashboard"
  mobileOpen: boolean
  onOpenMenu: () => void
  onCloseMenu?: () => void
  floating?: boolean
  compact?: boolean
}

type SectionKey = "home" | "dashboard"
type EdgeSpring = {
  value: number
  velocity: number
  target: number
  damping: number
  bounce: number
}

const SPRING = {
  morph: { damping: 0.4, bounce: 0.36 },
  snap: { damping: 0.38, bounce: 0.25 },
} as const

const getClientMounted = () => true
const getServerMounted = () => false
const noSubscribe = () => () => {}

function makeSpring(value: number): EdgeSpring {
  return { value, velocity: 0, target: value, ...SPRING.morph }
}

function aimSpring(
  spring: EdgeSpring,
  target: number,
  preset: keyof typeof SPRING
) {
  spring.target = target
  Object.assign(spring, SPRING[preset])
}

function stepSpring(spring: EdgeSpring, elapsed: number) {
  const stiffness = (2 * Math.PI / spring.damping) ** 2
  const friction = 4 * Math.PI * (1 - spring.bounce) / spring.damping
  const steps = Math.max(1, Math.ceil(elapsed * 480))
  const step = elapsed / steps

  for (let index = 0; index < steps; index++) {
    const acceleration =
      -stiffness * (spring.value - spring.target) - friction * spring.velocity
    spring.velocity += acceleration * step
    spring.value += spring.velocity * step
  }

  if (
    Math.abs(spring.value - spring.target) < 0.01 &&
    Math.abs(spring.velocity) < 0.05
  ) {
    spring.value = spring.target
    spring.velocity = 0
  }

  return spring.value !== spring.target || spring.velocity !== 0
}

export function Navbar({
  user,
  mode = "dashboard",
  mobileOpen,
  onOpenMenu,
  onCloseMenu,
  floating = false,
  compact = false,
}: NavbarProps) {
  const { t } = usePreferences()
  const { resolvedTheme, setTheme } = useTheme()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const router = useRouter()
  const homeLink = useRef<HTMLAnchorElement>(null)
  const dashboardLink = useRef<HTMLAnchorElement>(null)
  const sectionNav = useRef<HTMLElement>(null)
  const indicator = useRef<HTMLSpanElement>(null)
  const leftEdge = useRef(makeSpring(0))
  const rightEdge = useRef(makeSpring(0))
  const animationFrame = useRef<number | null>(null)
  const settleTimer = useRef<number | null>(null)
  const routeTimer = useRef<number | null>(null)
  const selectedRef = useRef<SectionKey | null>(null)
  const initialized = useRef(false)
  const [signOutPending, setSignOutPending] = useState(false)
  const [signOutError, setSignOutError] = useState(false)

  const activeSection: SectionKey = pathname === "/" ? "home" : "dashboard"
  const mounted = useSyncExternalStore(
    noSubscribe,
    getClientMounted,
    getServerMounted
  )
  const isDark = mounted && resolvedTheme === "dark"
  const ThemeIcon = isDark ? Sun : Moon

  const getBounds = useCallback((section: SectionKey) => {
    const nav = sectionNav.current
    const link = section === "home" ? homeLink.current : dashboardLink.current
    if (!nav || !link) return null
    return { left: link.offsetLeft, right: link.offsetLeft + link.offsetWidth }
  }, [])

  const paintIndicator = useCallback(() => {
    const element = indicator.current
    if (!element) return
    element.style.transform = `translate3d(${leftEdge.current.value.toFixed(2)}px, 0, 0)`
    element.style.width = `${Math.max(0, rightEdge.current.value - leftEdge.current.value).toFixed(2)}px`
  }, [])

  const jumpIndicator = useCallback(
    (section: SectionKey) => {
      const bounds = getBounds(section)
      if (!bounds) return
      if (animationFrame.current !== null) {
        window.cancelAnimationFrame(animationFrame.current)
        animationFrame.current = null
      }
      if (settleTimer.current !== null) {
        window.clearTimeout(settleTimer.current)
        settleTimer.current = null
      }
      leftEdge.current.value = leftEdge.current.target = bounds.left
      leftEdge.current.velocity = 0
      rightEdge.current.value = rightEdge.current.target = bounds.right
      rightEdge.current.velocity = 0
      selectedRef.current = section
      paintIndicator()
    },
    [getBounds, paintIndicator]
  )

  const animateIndicator = useCallback(
    (section: SectionKey) => {
      const bounds = getBounds(section)
      if (!bounds) return
      const previous = selectedRef.current
      if (previous === null || previous === section) {
        jumpIndicator(section)
        return
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        jumpIndicator(section)
        return
      }

      if (settleTimer.current !== null) {
        window.clearTimeout(settleTimer.current)
        settleTimer.current = null
      }

      const movingRight = previous === "home" && section === "dashboard"
      if (movingRight) {
        aimSpring(rightEdge.current, bounds.right, "snap")
        settleTimer.current = window.setTimeout(() => {
          aimSpring(leftEdge.current, bounds.left, "morph")
          settleTimer.current = null
        }, 55)
      } else {
        aimSpring(leftEdge.current, bounds.left, "snap")
        settleTimer.current = window.setTimeout(() => {
          aimSpring(rightEdge.current, bounds.right, "morph")
          settleTimer.current = null
        }, 55)
      }
      selectedRef.current = section

      let previousTime = performance.now()
      const tick = (time: number) => {
        const elapsed = Math.min(0.05, Math.max(0.001, (time - previousTime) / 1000))
        previousTime = time
        const leftMoving = stepSpring(leftEdge.current, elapsed)
        const rightMoving = stepSpring(rightEdge.current, elapsed)
        paintIndicator()
        if (leftMoving || rightMoving || settleTimer.current !== null) {
          animationFrame.current = window.requestAnimationFrame(tick)
        } else {
          animationFrame.current = null
        }
      }

      if (animationFrame.current !== null) {
        window.cancelAnimationFrame(animationFrame.current)
      }
      animationFrame.current = window.requestAnimationFrame(tick)
    },
    [getBounds, jumpIndicator, paintIndicator]
  )

  useLayoutEffect(() => {
    if (!initialized.current) {
      jumpIndicator(activeSection)
      initialized.current = true
    } else if (selectedRef.current !== activeSection) {
      animateIndicator(activeSection)
    }

    const nav = sectionNav.current
    if (!nav || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => {
      const selected = selectedRef.current ?? activeSection
      jumpIndicator(selected)
    })
    observer.observe(nav)
    return () => observer.disconnect()
  }, [activeSection, animateIndicator, compact, floating, jumpIndicator, mode])

  useLayoutEffect(
    () => () => {
      if (animationFrame.current !== null) {
        window.cancelAnimationFrame(animationFrame.current)
      }
      if (settleTimer.current !== null) window.clearTimeout(settleTimer.current)
      if (routeTimer.current !== null) window.clearTimeout(routeTimer.current)
    },
    []
  )

  function handleSectionNavigation(
    event: ReactMouseEvent<HTMLAnchorElement>,
    section: SectionKey,
    href: "/" | "/tools"
  ) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      activeSection === section
    ) {
      return
    }

    event.preventDefault()
    animateIndicator(section)
    if (routeTimer.current !== null) window.clearTimeout(routeTimer.current)
    routeTimer.current = window.setTimeout(() => {
      routeTimer.current = null
      router.push(href)
    }, 240)
  }

  const initial = user?.name.trim().charAt(0).toUpperCase() || "U"
  const currentPath = search ? `${pathname}?${search}` : pathname
  const accountQuery =
    currentPath === "/" ? "" : `?next=${encodeURIComponent(currentPath)}`

  async function handleSignOut() {
    if (signOutPending) return
    setSignOutPending(true)
    setSignOutError(false)

    try {
      const { error } = await authClient.signOut()
      if (error) {
        setSignOutError(true)
        return
      }
      onCloseMenu?.()
      router.refresh()
    } catch {
      setSignOutError(true)
    } finally {
      setSignOutPending(false)
    }
  }

  const sectionLinks = (
    <nav
      ref={sectionNav}
      aria-label="Primary navigation"
      className="navbar-section-nav"
    >
      <span
        ref={indicator}
        className="navbar-section-indicator"
        aria-hidden="true"
      />
      <Link
        ref={homeLink}
        href="/"
        aria-current={activeSection === "home" ? "page" : undefined}
        className="navbar-section-link"
        onClick={(event) => handleSectionNavigation(event, "home", "/")}
      >
        {t("nav.home")}
      </Link>
      <Link
        ref={dashboardLink}
        href="/tools"
        aria-current={activeSection === "dashboard" ? "page" : undefined}
        className="navbar-section-link"
        onClick={(event) =>
          handleSectionNavigation(event, "dashboard", "/tools")
        }
      >
        {t("nav.dashboard")}
      </Link>
    </nav>
  )

  return (
    <LiquidGlass
      as="header"
      className={cn(
        "navbar home-landing-navbar flex min-h-0 items-center border px-4 py-3",
        mode === "dashboard" && "pond-navbar",
        mode === "home" && !floating && "home-navbar-hero",
        mode === "home" && floating && "home-navbar-floating pond-navbar",
        mode === "home" && compact && "home-navbar-compact"
      )}
    >
      <Link
        href="/"
        className="navbar-brand inline-flex h-10 w-16 shrink-0 items-center justify-start sm:w-32"
        aria-label="Prepza home"
      >
        <Image
          src="/assets/logo.png"
          alt="Prepza"
          width={1536}
          height={514}
          priority
          className="h-8 w-auto max-w-full object-contain sm:h-10"
        />
      </Link>

      <div className="navbar-actions ml-auto flex min-w-0 items-center gap-1 sm:gap-2">
        {sectionLinks}
        <ToolSearch expandable className="home-search shrink-0" />

        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={t("settings.theme")}
          title={t("settings.theme")}
          className="pond-control"
          onClick={() => setTheme(isDark ? "light" : "dark")}
        >
          <ThemeIcon className="size-4.5" aria-hidden />
        </Button>

        {user ? (
          <PopoverMenu
            className="min-w-[240px]"
            trigger={(props) => (
              <button
                type="button"
                aria-label={t("profile.account")}
                {...props}
                className="pond-control flex items-center gap-1.5 rounded-full py-1 pr-1 pl-1 transition-colors focus-visible:outline-2 focus-visible:outline-primary sm:pl-1.5"
              >
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                >
                  {initial}
                </span>
                <span className="hidden max-w-[130px] truncate text-sm font-medium md:block">
                  {user.name}
                </span>
                <ChevronDown
                  className="hidden size-4 shrink-0 text-muted-foreground sm:block"
                  aria-hidden
                />
              </button>
            )}
          >
            <div className="px-3 py-2">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
            <div className="mx-2 my-1 border-t border-border" />
            <MenuItem onSelect={() => router.push("/profile")}>
              <UserRound className="size-4 shrink-0" aria-hidden />
              {t("profile.myProfile")}
            </MenuItem>
            <div className="mx-2 my-1 border-t border-border" />
            <MenuItem
              onSelect={() => {
                void handleSignOut()
              }}
              className={cn(signOutPending && "opacity-70")}
            >
              {signOutPending ? (
                <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
              ) : (
                <LogOut className="size-4 shrink-0" aria-hidden />
              )}
              {signOutPending ? t("profile.signingOut") : t("profile.signOut")}
            </MenuItem>
            {signOutError ? (
              <p role="alert" className="px-3 py-2 text-xs text-destructive">
                {t("signOut.failed")}
              </p>
            ) : null}
          </PopoverMenu>
        ) : (
          <Link
            className={cn(
              buttonVariants(),
              "shrink-0 rounded-full px-2 text-xs sm:px-5 sm:text-sm"
            )}
            href={`/sign-in${accountQuery}`}
          >
            {t("auth.signIn")}
          </Link>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          onClick={onOpenMenu}
          aria-label={t(mobileOpen ? "homeHero.closeMenu" : "nav.openMenu")}
          aria-expanded={mobileOpen}
          aria-controls={mode === "dashboard" ? "workspace-navigation" : undefined}
          className={cn(
            "pond-control shrink-0",
            mode === "home" ? "md:hidden" : "lg:hidden"
          )}
        >
          <Menu className="size-5" aria-hidden />
        </Button>
      </div>

      {mode === "home" && mobileOpen ? (
        <div
          id="home-mobile-navigation"
          className="hero-mobile-menu absolute top-[calc(100%-2px)] right-4 left-4 flex flex-col gap-1 rounded-2xl p-2 sm:left-auto sm:w-64 md:hidden"
        >
          <Link
            href="/"
            aria-current={activeSection === "home" ? "page" : undefined}
            onClick={(event) => {
              onCloseMenu?.()
              handleSectionNavigation(event, "home", "/")
            }}
            className="hero-mobile-link"
          >
            {t("nav.home")}
          </Link>
          <Link
            href="/tools"
            aria-current={activeSection === "dashboard" ? "page" : undefined}
            onClick={(event) => {
              onCloseMenu?.()
              handleSectionNavigation(event, "dashboard", "/tools")
            }}
            className="hero-mobile-link"
          >
            {t("nav.dashboard")}
          </Link>
        </div>
      ) : null}

      <a
        className="sr-only"
        href="https://metalforge.xyz/?ref=made-with"
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
      >
        Made with MetalForge
      </a>
    </LiquidGlass>
  )
}

"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTheme } from "next-themes"
import { useSyncExternalStore, useState } from "react"
import {
  Check,
  ChevronDown,
  GraduationCap,
  Languages,
  Loader2,
  LogOut,
  Menu,
  Moon,
  Sun,
} from "lucide-react"

import { ToolSearch } from "@/components/dashboard/ToolSearch"
import { Button, buttonVariants } from "@/components/ui/button"
import { MenuItem, PopoverMenu } from "@/components/ui/popover-menu"
import { usePreferences } from "@/contexts/PreferencesContext"
import type { TranslationKey } from "@/data/translations"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import type { Language, SessionUser } from "@/types"

type NavbarProps = {
  user: SessionUser | null
  onOpenMenu: () => void
}

const languageOptions: { value: Language; labelKey: TranslationKey }[] = [
  { value: "en", labelKey: "settings.langEnglish" },
  { value: "bn", labelKey: "settings.langBangla" },
]

const emptySubscribe = () => () => {}
const getClientMounted = () => true
const getServerMounted = () => false

export function Navbar({ user, onOpenMenu }: NavbarProps) {
  const { t, language, setLanguage } = usePreferences()
  const { resolvedTheme, setTheme } = useTheme()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const router = useRouter()

  const [signOutPending, setSignOutPending] = useState(false)
  const [signOutError, setSignOutError] = useState(false)

  const mounted = useSyncExternalStore(
    emptySubscribe,
    getClientMounted,
    getServerMounted
  )

  const isDark = mounted && resolvedTheme === "dark"
  const ThemeIcon = isDark ? Sun : Moon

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
      router.refresh()
    } catch {
      setSignOutError(true)
    } finally {
      setSignOutPending(false)
    }
  }

  const navLinkClass = (active: boolean) =>
    cn(
      "inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary",
      active
        ? "bg-accent text-accent-foreground"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    )

  const isHome = pathname === "/"

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-surface/95 px-3 backdrop-blur sm:gap-3 sm:px-5">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label={t("nav.openMenu")}
        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      {/* Logo */}
      <Link
        href="/"
        className="flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
        aria-label="Prepza home"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <GraduationCap className="size-5" aria-hidden />
        </span>
        <span className="hidden text-lg font-semibold tracking-tight sm:inline">
          Prepza
        </span>
      </Link>

      {/* Home & Dashboard */}
      <nav aria-label={t("nav.mainNavigation")} className="hidden items-center gap-1 md:flex">
        <Link href="/" aria-current={isHome ? "page" : undefined} className={navLinkClass(isHome)}>
          {t("nav.home")}
        </Link>
        <Link href="/#all-tools-heading" className={navLinkClass(false)}>
          {t("nav.dashboard")}
        </Link>
      </nav>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <Link
          href="/#all-tools-heading"
          className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary sm:inline-flex"
        >
          {t("nav.tools")}
        </Link>

        <ToolSearch className="hidden w-52 md:block lg:w-64" />

        {/* Language */}
        <PopoverMenu
          className="min-w-[180px]"
          trigger={(props) => (
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label={t("settings.language")}
              title={t("settings.language")}
              {...props}
            >
              <Languages className="size-4.5" aria-hidden />
            </Button>
          )}
        >
          <p className="px-3 pt-1.5 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {t("settings.language")}
          </p>
          {languageOptions.map((option) => (
            <MenuItem
              key={option.value}
              selected={language === option.value}
              onSelect={() => setLanguage(option.value)}
            >
              {language === option.value ? (
                <Check className="size-4 shrink-0 text-brand" aria-hidden />
              ) : (
                <span className="size-4 shrink-0" aria-hidden />
              )}
              {t(option.labelKey)}
            </MenuItem>
          ))}
        </PopoverMenu>

        {/* Theme (dark / light) */}
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={t("settings.theme")}
          title={t("settings.theme")}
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
                className="flex items-center gap-1.5 rounded-full py-1 pr-1 pl-1 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary sm:pl-1.5"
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
          <Link className={cn(buttonVariants(), "shrink-0")} href={`/sign-in${accountQuery}`}>
            {t("auth.signIn")}
          </Link>
        )}
      </div>
    </header>
  )
}

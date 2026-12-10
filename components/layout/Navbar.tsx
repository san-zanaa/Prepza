"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTheme } from "next-themes"
import { useSyncExternalStore, useState } from "react"
import { ChevronDown, Loader2, LogOut, Menu, Moon, Sun } from "lucide-react"

import { ToolSearch } from "@/components/dashboard/ToolSearch"
import { PrepzaLogo } from "@/components/layout/PrepzaLogo"
import { Button, buttonVariants } from "@/components/ui/button"
import { MenuItem, PopoverMenu } from "@/components/ui/popover-menu"
import { usePreferences } from "@/contexts/PreferencesContext"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import type { SessionUser } from "@/types"

type NavbarProps = {
  user: SessionUser | null
  mobileOpen: boolean
  onOpenMenu: () => void
}

const emptySubscribe = () => () => {}
const getClientMounted = () => true
const getServerMounted = () => false

export function Navbar({ user, mobileOpen, onOpenMenu }: NavbarProps) {
  const { t } = usePreferences()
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

  return (
    <header className="pond-navbar sticky top-2 z-30 mx-2 mt-2 flex min-h-12 shrink-0 items-center gap-1.5 rounded-2xl border px-2 py-1 sm:top-4 sm:mx-6 sm:mt-4 sm:gap-3 sm:px-4 lg:mx-8">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label={t("nav.openMenu")}
        aria-expanded={mobileOpen}
        aria-controls="workspace-navigation"
        className="pond-control flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <Link
        href="/"
        className="inline-flex w-[4.25rem] min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-primary min-[360px]:w-20 sm:w-32"
        aria-label="Prepza home"
      >
        <PrepzaLogo />
      </Link>

      <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2">
        <Link
          href="/"
          className="pond-control flex h-9 shrink-0 items-center rounded-lg px-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary min-[360px]:px-2 sm:px-3 sm:text-sm"
        >
          Home
        </Link>
        <ToolSearch expandable className="shrink-0" />

        {/* Theme (dark / light) */}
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
      </div>
    </header>
  )
}

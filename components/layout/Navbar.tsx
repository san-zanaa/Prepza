"use client"

import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { useSyncExternalStore, useState } from "react"
import {
  Check,
  ChevronDown,
  Contrast,
  Languages,
  Loader2,
  LogOut,
  Menu,
  Moon,
  Sun,
  Type,
} from "lucide-react"

import { ToolSearch } from "@/components/dashboard/ToolSearch"
import { Button } from "@/components/ui/button"
import { MenuItem, PopoverMenu } from "@/components/ui/popover-menu"
import { usePreferences } from "@/contexts/PreferencesContext"
import { tools } from "@/data/tools"
import { translations, type TranslationKey } from "@/data/translations"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import type { Language, SessionUser, ThemePreference } from "@/types"

type NavbarProps = {
  user: SessionUser
  onOpenMenu: () => void
}

const themeOptions: { value: ThemePreference; labelKey: TranslationKey }[] = [
  { value: "light", labelKey: "settings.light" },
  { value: "dark", labelKey: "settings.dark" },
  { value: "high-contrast", labelKey: "settings.highContrast" },
]

const fontSizeOptions: {
  value: "normal" | "large"
  labelKey: TranslationKey
}[] = [
  { value: "normal", labelKey: "settings.normal" },
  { value: "large", labelKey: "settings.large" },
]

const languageOptions: { value: Language; labelKey: TranslationKey }[] = [
  { value: "en", labelKey: "settings.langEnglish" },
  { value: "bn", labelKey: "settings.langBangla" },
]

function getPageTitle(pathname: string, language: Language): string {
  if (pathname === "/") return translations[language]["nav.dashboard"]
  const tool = tools.find((candidate) => candidate.href === pathname)
  if (tool) return tool.name[language]
  return "Prepza"
}

const emptySubscribe = () => () => {}
const getClientMounted = () => true
const getServerMounted = () => false

export function Navbar({ user, onOpenMenu }: NavbarProps) {
  const { t, language, setLanguage, fontSize, setFontSize } = usePreferences()
  const { resolvedTheme, setTheme } = useTheme()
  const pathname = usePathname()
  const router = useRouter()

  const [signOutPending, setSignOutPending] = useState(false)
  const [signOutError, setSignOutError] = useState(false)

  const mounted = useSyncExternalStore(
    emptySubscribe,
    getClientMounted,
    getServerMounted
  )

  const currentTheme: ThemePreference =
    resolvedTheme === "dark"
      ? "dark"
      : resolvedTheme === "high-contrast"
        ? "high-contrast"
        : "light"

  const ThemeIcon =
    !mounted || currentTheme === "light"
      ? Sun
      : currentTheme === "dark"
        ? Moon
        : Contrast

  const title = getPageTitle(pathname, language)
  const initial = user.name.trim().charAt(0).toUpperCase() || "U"

  async function handleSignOut() {
    if (signOutPending) return
    setSignOutPending(true)
    setSignOutError(false)

    try {
      const { error } = await authClient.signOut()
      if (error) {
        setSignOutError(true)
        setSignOutPending(false)
        return
      }
      router.push("/sign-in")
      router.refresh()
    } catch {
      setSignOutError(true)
      setSignOutPending(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-surface/95 px-3 backdrop-blur sm:px-5">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label={t("nav.openMenu")}
        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <h1 className="min-w-0 truncate text-base font-semibold tracking-tight sm:text-lg">
        {title}
      </h1>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <ToolSearch className="hidden w-56 sm:block lg:w-64" />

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

        {/* Theme */}
        <PopoverMenu
          trigger={(props) => (
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label={t("settings.theme")}
              title={t("settings.theme")}
              {...props}
            >
              <ThemeIcon className="size-4.5" aria-hidden />
            </Button>
          )}
        >
          <p className="px-3 pt-1.5 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {t("settings.theme")}
          </p>
          {themeOptions.map((option) => (
            <MenuItem
              key={option.value}
              selected={currentTheme === option.value && mounted}
              onSelect={() => setTheme(option.value)}
            >
              {currentTheme === option.value && mounted ? (
                <Check className="size-4 shrink-0 text-brand" aria-hidden />
              ) : (
                <span className="size-4 shrink-0" aria-hidden />
              )}
              {t(option.labelKey)}
            </MenuItem>
          ))}
        </PopoverMenu>

        <PopoverMenu
          trigger={(props) => (
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label={t("settings.fontSize")}
              title={t("settings.fontSize")}
              {...props}
            >
              <Type className="size-4.5" aria-hidden />
            </Button>
          )}
        >
          <p className="px-3 pt-1.5 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {t("settings.fontSize")}
          </p>
          {fontSizeOptions.map((option) => (
            <MenuItem
              key={option.value}
              selected={fontSize === option.value}
              onSelect={() => setFontSize(option.value)}
            >
              {fontSize === option.value ? (
                <Check className="size-4 shrink-0 text-brand" aria-hidden />
              ) : (
                <span className="size-4 shrink-0" aria-hidden />
              )}
              {t(option.labelKey)}
            </MenuItem>
          ))}
        </PopoverMenu>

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
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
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
      </div>
    </header>
  )
}

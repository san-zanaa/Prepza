"use client"

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { usePathname } from "next/navigation"

import { ToolVisitTracker } from "@/components/dashboard/ToolVisitTracker"
import { Footer } from "@/components/layout/Footer"
import { Navbar } from "@/components/layout/Navbar"
import { Sidebar } from "@/components/layout/Sidebar"
import { ToolFavoritePlacement } from "@/components/layout/ToolFavoritePlacement"
import { useTranslations } from "@/contexts/PreferencesContext"
import { tools } from "@/data/tools"
import {
  readSidebarCollapsed,
  subscribePreferences,
  writeSidebarCollapsed,
} from "@/lib/storage"
import { cn } from "@/lib/utils"
import type { SessionUser } from "@/types"

type DashboardShellProps = {
  user: SessionUser | null
  children: ReactNode
}

const getServerCollapsed = () => false

export function DashboardShell({ user, children }: DashboardShellProps) {
  const { t } = useTranslations()
  const pathname = usePathname()
  const immersiveTyping = pathname === "/typing-speed-test"
  const homePage = pathname === "/"
  const allToolsPage = pathname === "/tools"
  const showWorkspace = !immersiveTyping && !homePage
  const currentTool = homePage
    ? undefined
    : tools
        .filter(
          (tool) =>
            pathname === tool.href || pathname.startsWith(`${tool.href}/`)
        )
        .sort((first, second) => second.href.length - first.href.length)[0]

  const collapsed = useSyncExternalStore(
    subscribePreferences,
    readSidebarCollapsed,
    getServerCollapsed
  )
  const [mobileOpen, setMobileOpen] = useState(false)

  const [lastPathname, setLastPathname] = useState(pathname)
  if (lastPathname !== pathname) {
    setLastPathname(pathname)
    setMobileOpen(false)
  }

  useEffect(() => {
    if (!mobileOpen) return
    const previousOverflow = document.body.style.overflow
    const desktop = window.matchMedia("(min-width: 64rem)")
    function closeDrawerOnDesktop() {
      if (desktop.matches) setMobileOpen(false)
    }
    document.body.style.overflow = "hidden"
    desktop.addEventListener("change", closeDrawerOnDesktop)
    return () => {
      document.body.style.overflow = previousOverflow
      desktop.removeEventListener("change", closeDrawerOnDesktop)
    }
  }, [mobileOpen])

  function handleToggleCollapse() {
    writeSidebarCollapsed(!collapsed)
  }

  return (
    <div className={cn("relative z-10 flex min-h-svh flex-col", showWorkspace && "dashboard-pond")}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {t("common.skipToContent")}
      </a>

      {showWorkspace && (
        <Navbar
          user={user}
          mode="dashboard"
          compact={false}
          mobileOpen={mobileOpen}
          onOpenMenu={() => setMobileOpen(true)}
        />
      )}
      {showWorkspace && <div aria-hidden className="h-[66px] shrink-0" />}

      <div className={cn("flex min-w-0 flex-1", showWorkspace && "lg:gap-5 lg:px-8")}>
        {showWorkspace && (
          <Sidebar
            collapsed={collapsed}
            onToggleCollapse={handleToggleCollapse}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          {homePage ? (
            children
          ) : (
            <>
              <main
                id="main-content"
                className={immersiveTyping ? "flex min-h-svh flex-1 px-3 py-3 sm:px-5" : "flex-1 px-4 py-6 sm:px-6 lg:px-0"}
              >
                <div className={immersiveTyping ? "flex w-full min-w-0 flex-col" : cn("mx-auto flex w-full max-w-6xl flex-col gap-8 px-3 py-4 sm:p-6", !allToolsPage && "pond-sheet", allToolsPage && "rounded-3xl border border-border shadow-[var(--shadow-card)]")}>
                  {showWorkspace && currentTool && (
                    <ToolFavoritePlacement tool={currentTool} />
                  )}
                  {children}
                </div>
              </main>
              {showWorkspace && <Footer user={user} />}
            </>
          )}
        </div>
      </div>

      <ToolVisitTracker />
    </div>
  )
}

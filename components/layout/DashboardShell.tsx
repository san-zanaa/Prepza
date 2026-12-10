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
import { useTranslations } from "@/contexts/PreferencesContext"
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
  const showWorkspace = !immersiveTyping && !homePage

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
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  function handleToggleCollapse() {
    writeSidebarCollapsed(!collapsed)
  }

  return (
    <div className={cn("relative z-10 flex min-h-svh", showWorkspace && "dashboard-pond")}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {t("common.skipToContent")}
      </a>

      {showWorkspace && <Sidebar
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />}

      <div className="flex min-w-0 flex-1 flex-col">
        {showWorkspace && <Navbar user={user} onOpenMenu={() => setMobileOpen(true)} />}
        <main id="main-content" className={immersiveTyping ? "flex min-h-svh flex-1 px-3 py-3 sm:px-5" : homePage ? "min-h-svh w-full flex-1 p-0" : "flex-1 px-4 py-6 sm:px-6 lg:px-8"}>
          <div className={immersiveTyping ? "flex w-full min-w-0 flex-col" : homePage ? "w-full min-w-0" : "pond-sheet mx-auto flex w-full max-w-6xl flex-col gap-8 px-3 py-4 sm:p-6"}>
            {children}
          </div>
        </main>
        {/* The typing test is a distraction-free surface: no footer under it. */}
        {!immersiveTyping && <Footer />}
      </div>

      <ToolVisitTracker />
    </div>
  )
}

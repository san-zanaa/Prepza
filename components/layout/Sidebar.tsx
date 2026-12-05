"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react"

import { navGroups } from "@/data/navigation"
import { useTranslations } from "@/contexts/PreferencesContext"
import { cn } from "@/lib/utils"

type SidebarProps = {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { t, language } = useTranslations()
  const pathname = usePathname()

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label={t("common.close")}
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/45 lg:hidden"
        />
      ) : null}

      <aside
        aria-label={t("nav.mainNavigation")}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-border bg-surface transition-transform duration-200 lg:sticky lg:top-0 lg:h-svh lg:translate-x-0 lg:transition-[width]",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          collapsed && "lg:w-[88px]"
        )}
      >
        {/* Brand + controls */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center gap-2.5 border-b border-border px-4",
            collapsed && "lg:justify-center lg:gap-1 lg:px-2"
          )}
        >
          <Link
            href="/"
            onClick={onCloseMobile}
            className="flex min-w-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
                aria-hidden
              >
                <path d="M22 10 12 5 2 10l10 5 10-5Z" />
                <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
              </svg>
            </span>
            <span
              className={cn(
                "truncate text-lg font-semibold tracking-tight",
                collapsed && "lg:hidden"
              )}
            >
              Prepza
            </span>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t("common.close")}
            className="ml-auto flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
          >
            <X className="size-5" aria-hidden />
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? t("nav.expand") : t("nav.collapse")}
            title={collapsed ? t("nav.expand") : t("nav.collapse")}
            className={cn(
              "hidden size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:flex",
              collapsed ? "ml-0" : "ml-auto"
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4.5" aria-hidden />
            ) : (
              <PanelLeftClose className="size-4.5" aria-hidden />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-5">
            {navGroups.map((group) => (
              <li key={group.id}>
                <p
                  className={cn(
                    "px-2.5 pb-1.5 text-[0.7rem] font-semibold tracking-wider text-muted-foreground uppercase",
                    collapsed && "lg:hidden"
                  )}
                >
                  {group.label[language]}
                </p>
                <ul className="flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const active =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href)
                    const Icon = item.icon

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onCloseMobile}
                          aria-current={active ? "page" : undefined}
                          title={collapsed ? item.label[language] : undefined}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors",
                            "focus-visible:outline-2 focus-visible:outline-primary",
                            collapsed && "lg:justify-center lg:px-0",
                            active
                              ? "bg-accent font-semibold text-accent-foreground"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground"
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-4.5 shrink-0",
                              active && "text-brand"
                            )}
                            aria-hidden
                          />
                          <span
                            className={cn("truncate", collapsed && "lg:hidden")}
                          >
                            {item.label[language]}
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-border px-4 py-3.5">
          <p
            className={cn(
              "text-xs leading-relaxed text-muted-foreground",
              collapsed && "lg:hidden"
            )}
          >
            {t("nav.privacyNote")}
          </p>
          <p
            className={cn(
              "text-[0.7rem] tracking-wide text-muted-foreground",
              collapsed && "lg:hidden"
            )}
          >
            Prepza · {t("appVersion")}
          </p>
        </div>
      </aside>
    </>
  )
}

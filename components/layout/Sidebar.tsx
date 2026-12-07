"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, PanelLeftClose, PanelLeftOpen, X } from "lucide-react"
import { useId, useState, useSyncExternalStore } from "react"

import { workspaceGroup } from "@/data/navigation"
import { sections as toolSections } from "@/data/sections"
import type { Language, NavItem } from "@/types"
import { useTranslations } from "@/contexts/PreferencesContext"
import { cn } from "@/lib/utils"

type SidebarProps = {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

const sections = toolSections.map((section) => {
  const nestedToolIds = new Set<string>(
    section.subsections?.flatMap((subSection) => subSection.toolIds) ?? []
  )
  return {
    ...section,
    items: section.tools
      .filter((tool) => !nestedToolIds.has(tool.id))
      .map((tool) => ({ href: tool.href, label: tool.name, icon: tool.icon })),
    subsections: (section.subsections ?? []).map((subSection) => ({
      id: subSection.id,
      label: subSection.label,
      icon: "icon" in subSection ? subSection.icon : undefined,
      items: subSection.tools.map((tool) => ({
        href: tool.href,
        label: tool.name,
        icon: tool.icon,
      })),
    })),
  }
})

const desktopQuery = "(min-width: 64rem)"
function subscribeDesktop(listener: () => void) {
  const query = window.matchMedia(desktopQuery)
  query.addEventListener("change", listener)
  return () => query.removeEventListener("change", listener)
}
const isDesktop = () => window.matchMedia(desktopQuery).matches
const serverDesktop = () => false

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/")
}

function findActiveSubKey(pathname: string): string | null {
  for (const section of sections) {
    for (const subSection of section.subsections) {
      if (subSection.items.some((item) => isActive(pathname, item.href)))
        return `${section.id}/${subSection.id}`
    }
  }
  return null
}

function SidebarLinks({
  items,
  pathname,
  language,
  collapsed,
  onCloseMobile,
}: {
  items: readonly NavItem[]
  pathname: string
  language: Language
  collapsed: boolean
  onCloseMobile: () => void
}) {
  return (
    <ul className="flex flex-col gap-0.5">
      {items.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href)
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onCloseMobile}
              aria-current={active ? "page" : undefined}
              title={collapsed ? label[language] : undefined}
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
                className={cn("size-4.5 shrink-0", active && "text-brand")}
                aria-hidden
              />
              <span className={cn("min-w-0 leading-snug", collapsed && "lg:hidden")}>
                {label[language]}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { t, language } = useTranslations()
  const pathname = usePathname()
  const panelPrefix = useId()
  const iconOnly =
    useSyncExternalStore(subscribeDesktop, isDesktop, serverDesktop) &&
    collapsed
  const activeSection = sections.find(
    (section) =>
      section.items.some((item) => isActive(pathname, item.href)) ||
      section.subsections.some((subSection) =>
        subSection.items.some((item) => isActive(pathname, item.href))
      )
  )?.id
  const activeSubKey = findActiveSubKey(pathname)
  const [navigation, setNavigation] = useState<{
    pathname: string
    open: Record<string, boolean>
  }>(() => ({
    pathname,
    open: {
      ...(activeSection ? { [activeSection]: true } : {}),
      ...(activeSubKey ? { [activeSubKey]: true } : {}),
    },
  }))

  if (pathname !== navigation.pathname) {
    setNavigation({
      pathname,
      open: {
        ...navigation.open,
        ...(activeSection ? { [activeSection]: true } : {}),
        ...(activeSubKey ? { [activeSubKey]: true } : {}),
      },
    })
  }

  function toggleSection(id: string) {
    setNavigation((current) => ({
      ...current,
      open: { ...current.open, [id]: iconOnly || !current.open[id] },
    }))
    if (iconOnly) onToggleCollapse()
  }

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
          "fixed inset-y-0 left-0 z-50 flex w-[296px] max-w-[calc(100vw-2rem)] flex-col border-r border-border bg-surface transition-transform duration-200 lg:sticky lg:top-0 lg:h-svh lg:max-w-none lg:translate-x-0 lg:transition-[width]",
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
          <div className="mb-5">
            <p
              className={cn(
                "px-2.5 pb-1.5 text-[0.7rem] font-semibold tracking-wider text-muted-foreground uppercase",
                collapsed && "lg:hidden"
              )}
            >
              {workspaceGroup.label[language]}
            </p>
            <SidebarLinks
              items={workspaceGroup.items}
              pathname={pathname}
              language={language}
              collapsed={collapsed}
              onCloseMobile={onCloseMobile}
            />
          </div>
          <ul className="flex flex-col gap-1">
            {sections.map(({ id, label, icon: Icon, items, subsections }) => {
              const active = id === activeSection
              const expanded = !iconOnly && Boolean(navigation.open[id])
              const panelId = `${panelPrefix}-${id}`
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => toggleSection(id)}
                    aria-label={label[language]}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    title={iconOnly ? label[language] : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-start text-sm font-medium transition-colors",
                      "focus-visible:outline-2 focus-visible:outline-primary",
                      iconOnly && "justify-center px-0",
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
                      className={cn("min-w-0 flex-1", iconOnly && "hidden")}
                    >
                      {label[language]}
                    </span>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 transition-transform motion-reduce:transition-none",
                        expanded && "rotate-180",
                        iconOnly && "hidden"
                      )}
                      aria-hidden
                    />
                  </button>
                  <div
                    id={panelId}
                    inert={!expanded}
                    aria-hidden={!expanded}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none",
                      expanded
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="ms-3.5 border-s border-border py-1 ps-2 pe-0">
                        {items.length ? (
                          <SidebarLinks
                            items={items}
                            pathname={pathname}
                            language={language}
                            collapsed={false}
                            onCloseMobile={onCloseMobile}
                          />
                        ) : null}
                        {subsections.map((subSection) => {
                          const subKey = `${id}/${subSection.id}`
                          const subActive = subSection.items.some((item) =>
                            isActive(pathname, item.href)
                          )
                          const subExpanded = Boolean(navigation.open[subKey])
                          const subPanelId = `${panelPrefix}-${id}-${subSection.id}`
                          const SubIcon = subSection.icon
                          return (
                            <div key={subSection.id} className="mt-1">
                              <button
                                type="button"
                                onClick={() => toggleSection(subKey)}
                                aria-expanded={subExpanded}
                                aria-controls={subPanelId}
                                className={cn(
                                  "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-start text-xs font-semibold transition-colors",
                                  "focus-visible:outline-2 focus-visible:outline-primary",
                                  subActive
                                    ? "text-brand"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                              >
                                {SubIcon ? (
                                  <SubIcon className="size-3.5 shrink-0" aria-hidden />
                                ) : null}
                                <span className="min-w-0 flex-1 truncate">
                                  {subSection.label[language]}
                                </span>
                                <ChevronDown
                                  className={cn(
                                    "size-3.5 shrink-0 transition-transform motion-reduce:transition-none",
                                    subExpanded && "rotate-180"
                                  )}
                                  aria-hidden
                                />
                              </button>
                              <div
                                id={subPanelId}
                                inert={!subExpanded}
                                aria-hidden={!subExpanded}
                                className={cn(
                                  "grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none",
                                  subExpanded
                                    ? "grid-rows-[1fr] opacity-100"
                                    : "grid-rows-[0fr] opacity-0"
                                )}
                              >
                                <div className="min-h-0 overflow-hidden">
                                  <div className="ms-2.5 border-s border-border py-0.5 ps-2 pe-0">
                                    <SidebarLinks
                                      items={subSection.items}
                                      pathname={pathname}
                                      language={language}
                                      collapsed={false}
                                      onCloseMobile={onCloseMobile}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                        {!items.length && !subsections.length ? (
                          <p className="px-2.5 py-2 text-xs text-muted-foreground">
                            {t("common.comingSoon")}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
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

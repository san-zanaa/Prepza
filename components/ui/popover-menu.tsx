"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import styles from "./popover-menu.module.css"

type PopoverMenuProps = {
  trigger: (props: {
    onClick: () => void
    "aria-expanded": boolean
    "aria-haspopup": "menu"
  }) => React.ReactNode
  children: React.ReactNode
  align?: "start" | "end"
  className?: string
  animated?: boolean
}

/**
 * Lightweight accessible dropdown menu built on native buttons.
 * Closes on outside click, Escape, or any selection inside the menu.
 */
export function PopoverMenu({
  trigger,
  children,
  align = "end",
  className,
  animated = false,
}: PopoverMenuProps) {
  const [open, setOpen] = useState(false)
  const [renderMenu, setRenderMenu] = useState(false)
  const [closing, setClosing] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (!animated || reduceMotion) {
      setRenderMenu(false)
      setClosing(false)
      return
    }

    setClosing(true)
  }, [animated])

  const openMenu = useCallback(() => {
    setClosing(false)
    setRenderMenu(true)
    setOpen(true)
  }, [])

  useEffect(() => {
    if (!animated || open || !closing) return
    const closeTimer = window.setTimeout(() => {
      setRenderMenu(false)
      setClosing(false)
    }, 260)
    return () => window.clearTimeout(closeTimer)
  }, [animated, closing, open])

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) close()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open, close])

  return (
    <div ref={containerRef} className="relative">
      {trigger({
        onClick: () => (open ? close() : openMenu()),
        "aria-expanded": open,
        "aria-haspopup": "menu",
      })}
      {(animated ? renderMenu : open) ? (
        <div
          role="menu"
          data-state={animated ? (closing ? "closing" : "open") : undefined}
          onClick={close}
          className={cn(
            animated && styles.animatedMenu,
            "absolute top-full z-50 mt-2 min-w-[210px] overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-[var(--shadow-card)]",
            align === "end" ? "right-0" : "left-0",
            className
          )}
        >
          {children}
        </div>
      ) : null}
    </div>
  )
}

type MenuItemProps = {
  children: React.ReactNode
  onSelect?: () => void
  selected?: boolean
  className?: string
}

export function MenuItem({
  children,
  onSelect,
  selected,
  className,
}: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={() => {
        onSelect?.()
      }}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors",
        "hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
        selected ? "font-semibold text-brand" : "text-foreground",
        className
      )}
    >
      {children}
    </button>
  )
}

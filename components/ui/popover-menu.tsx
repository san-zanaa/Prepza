"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

type PopoverMenuProps = {
  trigger: (props: {
    onClick: () => void
    "aria-expanded": boolean
    "aria-haspopup": "menu"
  }) => React.ReactNode
  children: React.ReactNode
  align?: "start" | "end"
  className?: string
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
}: PopoverMenuProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setOpen(false), [])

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
        onClick: () => setOpen((value) => !value),
        "aria-expanded": open,
        "aria-haspopup": "menu",
      })}
      {open ? (
        <div
          role="menu"
          onClick={close}
          className={cn(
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
        selected ? "font-semibold text-primary" : "text-foreground",
        className
      )}
    >
      {children}
    </button>
  )
}

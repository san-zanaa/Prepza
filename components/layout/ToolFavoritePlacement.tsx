"use client"

import { useLayoutEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"

import { ToolFavoriteButton } from "@/components/dashboard/ToolFavoriteButton"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { Tool } from "@/types"

type ToolFavoritePlacementProps = {
  tool: Tool
}

type Position = {
  left: number
  top: number
}

const INTERACTIVE_SELECTOR =
  'button, a[href], input, select, textarea, [role="button"]'

function findActionGroup(sheet: HTMLElement, heading: HTMLElement) {
  const headingRect = heading.getBoundingClientRect()

  for (
    let row = heading.parentElement;
    row && sheet.contains(row);
    row = row.parentElement
  ) {
    const display = window.getComputedStyle(row).display
    const isRow =
      display.includes("flex") || display.includes("grid")
    if (!isRow) continue
    if (display.includes("flex")) {
      const direction = window.getComputedStyle(row).flexDirection
      if (direction.startsWith("column")) continue
    }

    const children = Array.from(row.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement
    )
    const headingChild = children.find(
      (child) => child === heading || child.contains(heading)
    )
    if (!headingChild) continue

    const rightSiblings = children
      .filter((child) => child !== headingChild)
      .map((child) => ({ element: child, rect: child.getBoundingClientRect() }))
      .filter(
        ({ rect }) =>
          rect.left >= headingChild.getBoundingClientRect().right - 4 &&
          rect.top < headingRect.bottom
      )

    if (rightSiblings.length > 0) {
      return Math.min(...rightSiblings.map(({ rect }) => rect.left))
    }
    if (row === sheet) break
  }

  return null
}

function intersects(
  first: { left: number; top: number; right: number; bottom: number },
  second: DOMRect
) {
  return (
    first.left < second.right &&
    first.right > second.left &&
    first.top < second.bottom &&
    first.bottom > second.top
  )
}

function getHeadingTextRects(heading: HTMLElement) {
  const range = document.createRange()
  range.selectNodeContents(heading)
  const rects = Array.from(range.getClientRects())
  range.detach()
  return rects.length > 0 ? rects : [heading.getBoundingClientRect()]
}

export function ToolFavoritePlacement({ tool }: ToolFavoritePlacementProps) {
  const placementRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const { language } = useTranslations()
  const { resolvedTheme } = useTheme()

  useLayoutEffect(() => {
    const placement = placementRef.current
    const sheet = placement?.parentElement
    if (!placement || !sheet) return

    let frame: number | null = null
    placement.style.visibility = "hidden"

    const setFallbackPosition = () => {
      placement.style.left = "auto"
      placement.style.right = "8px"
      placement.style.top = "8px"
    }

    const measure = () => {
      frame = null
      const button = placement.firstElementChild
      const heading = sheet.querySelector<HTMLElement>("h1")
      const sheetRect = sheet.getBoundingClientRect()
      const placementRect = placement.getBoundingClientRect()
      const buttonWidth = placementRect.width || button?.getBoundingClientRect().width || 0
      const buttonHeight = placementRect.height || button?.getBoundingClientRect().height || 0
      const originLeft = sheetRect.left + sheet.clientLeft
      const originTop = sheetRect.top + sheet.clientTop
      let position: Position | null = null

      if (heading && buttonWidth > 0 && buttonHeight > 0) {
        const headingRect = heading.getBoundingClientRect()
        const lineHeight = Number.parseFloat(window.getComputedStyle(heading).lineHeight)
        const firstLineHeight = Number.isFinite(lineHeight)
          ? lineHeight
          : Number.parseFloat(window.getComputedStyle(heading).fontSize) * 1.2
        const actionLeft = findActionGroup(sheet, heading)
        const rightPadding = Number.parseFloat(
          window.getComputedStyle(sheet).paddingRight
        ) || 0
        const rightEdge =
          sheetRect.left + sheet.clientLeft + sheet.clientWidth - rightPadding
        const targetLeft = actionLeft === null
          ? rightEdge - buttonWidth
          : actionLeft - 8 - buttonWidth

        position = {
          left: targetLeft - originLeft,
          top:
            headingRect.top + firstLineHeight / 2 - buttonHeight / 2 - originTop,
        }
      }

      if (position) {
        const candidate = {
          left: originLeft + position.left!,
          top: originTop + position.top,
          right: originLeft + position.left! + buttonWidth,
          bottom: originTop + position.top + buttonHeight,
        }
        const headingTextRects = heading ? getHeadingTextRects(heading) : []
        const overlappingControl = Array.from(
          sheet.querySelectorAll<HTMLElement>(INTERACTIVE_SELECTOR)
        ).some((control) => {
          if (placement.contains(control)) return false
          return intersects(candidate, control.getBoundingClientRect())
        })
        const outsideSheet =
          candidate.left < originLeft + 8 ||
          candidate.right >
            sheetRect.left + sheet.clientLeft + sheet.clientWidth - 8

        if (
          headingTextRects.some((rect) => intersects(candidate, rect)) ||
          overlappingControl ||
          outsideSheet
        ) {
          position = null
        }
      }

      if (position) {
        placement.style.left = `${position.left}px`
        placement.style.right = "auto"
        placement.style.top = `${position.top}px`
      } else {
        setFallbackPosition()
      }

      placement.style.visibility = "visible"
    }

    const scheduleMeasurement = () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(measure)
    }

    const resizeObserver = new ResizeObserver(scheduleMeasurement)
    resizeObserver.observe(sheet)

    const mutationObserver = new MutationObserver(scheduleMeasurement)
    mutationObserver.observe(sheet, {
      childList: true,
      subtree: true,
      characterData: true,
    })

    const preferenceObserver = new MutationObserver(scheduleMeasurement)
    const preferenceObserverOptions: MutationObserverInit = {
      attributes: true,
      attributeFilter: ["class", "style", "data-font-size", "data-text-size"],
    }
    preferenceObserver.observe(document.documentElement, preferenceObserverOptions)
    preferenceObserver.observe(document.body, preferenceObserverOptions)

    window.addEventListener("resize", scheduleMeasurement)
    scheduleMeasurement()
    void document.fonts?.ready.then(scheduleMeasurement)

    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      mutationObserver.disconnect()
      preferenceObserver.disconnect()
      window.removeEventListener("resize", scheduleMeasurement)
    }
  }, [language, pathname, resolvedTheme, tool.id])

  return (
    <div
      ref={placementRef}
      className="absolute z-20"
      style={{ top: 8, right: 8, visibility: "hidden" }}
    >
      <ToolFavoriteButton tool={tool} />
    </div>
  )
}

"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

import { recordToolVisit } from "@/lib/storage"

export function ToolVisitTracker() {
  const pathname = usePathname()

  useEffect(() => {
    const toolId = pathname.split("/").filter(Boolean)[0]
    if (toolId) recordToolVisit(toolId)
  }, [pathname])

  return null
}

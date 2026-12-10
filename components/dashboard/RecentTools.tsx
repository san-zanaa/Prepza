"use client"

import { History } from "lucide-react"

import { ToolActivityCard } from "@/components/dashboard/ToolActivityCard"
import { readRecentTools } from "@/lib/storage"

export function RecentTools() {
  return (
    <ToolActivityCard
      headingId="recent-heading"
      icon={History}
      titleKey="dashboard.recentTitle"
      emptyKey="dashboard.recentEmpty"
      readToolIds={readRecentTools}
    />
  )
}

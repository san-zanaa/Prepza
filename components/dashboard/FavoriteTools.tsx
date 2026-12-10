"use client"

import { Star } from "lucide-react"

import { ToolActivityCard } from "@/components/dashboard/ToolActivityCard"
import { readFavoriteTools } from "@/lib/storage"

export function FavoriteTools() {
  return (
    <ToolActivityCard
      headingId="favorite-heading"
      icon={Star}
      titleKey="dashboard.favoritesTitle"
      emptyKey="dashboard.favoritesEmpty"
      readToolIds={readFavoriteTools}
    />
  )
}

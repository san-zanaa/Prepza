import type { LucideIcon } from "lucide-react"

export type Language = "en" | "bn"

export type FontSizePreference = "normal" | "large"

export type ThemePreference = "light" | "dark" | "high-contrast"

export type ToolCategoryId =
  "documents" | "calculators" | "career" | "productivity"

export interface LocalizedText {
  en: string
  bn: string
}

/** Whether a tool is usable today or still an honest placeholder page. */
export type ToolStatus = "available" | "planned"

export interface ToolCategory {
  id: ToolCategoryId
  label: LocalizedText
  description: LocalizedText
  icon: LucideIcon
}

export interface Tool {
  id: string
  href: string
  name: LocalizedText
  description: LocalizedText
  category: ToolCategoryId
  icon: LucideIcon
  plan: LocalizedText[]
  /** Defaults to `"planned"` when omitted. */
  status?: ToolStatus
}

export interface NavItem {
  href: string
  label: LocalizedText
  icon: LucideIcon
}

export interface NavGroup {
  id: string
  label: LocalizedText
  items: NavItem[]
}

export interface SessionUser {
  id: string
  name: string
  email: string
  image?: string | null
}

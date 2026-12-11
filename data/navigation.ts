import { Grid3X3, Timer } from "lucide-react"
import type { NavGroup } from "@/types"

export const workspaceGroup: NavGroup = {
  id: "workspace",
  label: { en: "Workspace" },
  items: [
    {
      href: "/tools",
      label: { en: "All Tools" },
      icon: Grid3X3,
    },
    {
      href: "/focus",
      label: { en: "Focus" },
      icon: Timer,
    },
  ],
}

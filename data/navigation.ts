import { House, Timer } from "lucide-react"
import type { NavGroup } from "@/types"

export const workspaceGroup: NavGroup = {
  id: "workspace",
  label: { en: "Workspace" },
  items: [
    {
      href: "/",
      label: { en: "Home" },
      icon: House,
    },
    {
      href: "/focus",
      label: { en: "Focus" },
      icon: Timer,
    },
  ],
}

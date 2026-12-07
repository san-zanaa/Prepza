import { House, Timer } from "lucide-react"
import type { NavGroup } from "@/types"

export const workspaceGroup: NavGroup = {
  id: "workspace",
  label: { en: "Workspace", bn: "ওয়ার্কস্পেস" },
  items: [
    {
      href: "/",
      label: { en: "Home", bn: "হোম" },
      icon: House,
    },
    {
      href: "/focus",
      label: { en: "Focus", bn: "ফোকাস" },
      icon: Timer,
    },
  ],
}

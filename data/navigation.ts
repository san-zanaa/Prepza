import { LayoutDashboard } from "lucide-react"
import { getToolsByCategory, toolCategories } from "@/data/tools"
import type { NavGroup } from "@/types"


export const navGroups: NavGroup[] = [
  {
    id: "workspace",
    label: { en: "Workspace", bn: "ওয়ার্কস্পেস" },
    items: [
      {
        href: "/",
        label: { en: "Dashboard", bn: "ড্যাশবোর্ড" },
        icon: LayoutDashboard,
      },
    ],
  },
  ...toolCategories.map((category) => ({
    id: category.id,
    label: category.label,
    items: getToolsByCategory(category.id).map((tool) => ({
      href: tool.href,
      label: tool.name,
      icon: tool.icon,
    })),
  })),
]

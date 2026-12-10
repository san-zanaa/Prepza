import type { Metadata } from "next"

import { ToolsSection } from "@/components/dashboard/ToolsSection"
import { sectionsWithTools } from "@/data/sections"

export const metadata: Metadata = {
  title: "All Tools",
}

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>
}) {
  const { category } = await searchParams
  const filter = sectionsWithTools.find((section) => section.id === category)?.id ?? "all"

  return <ToolsSection filter={filter} />
}

import type { Metadata } from "next"

import { HeroBanner } from "@/components/dashboard/HeroBanner"
import { FavoriteTools } from "@/components/dashboard/FavoriteTools"
import { RecentTools } from "@/components/dashboard/RecentTools"
import { TipsSection } from "@/components/dashboard/TipsSection"
import { ToolSearch } from "@/components/dashboard/ToolSearch"
import {
  CategoryShortcuts,
  ToolsSection,
} from "@/components/dashboard/ToolsSection"
import { StudySection } from "@/components/dashboard/study/StudySection"
import { toolCategories } from "@/data/tools"
import { getSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Dashboard",
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>
}) {
  const user = (await getSession())?.user ?? null
  const { category } = await searchParams
  const selected =
    toolCategories.find((item) => item.id === category)?.id ?? "all"
  const displayName = user?.name.trim().split(/\s+/)[0]

  return (
    <>
      <StudySection user={user ? { id: user.id } : null} />
      <div className="space-y-5">
        <HeroBanner userName={displayName} />
        <ToolSearch className="w-full sm:max-w-lg" />
        <CategoryShortcuts filter={selected} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <RecentTools />
        <FavoriteTools />
      </div>
      <ToolsSection filter={selected} />
      <TipsSection />
    </>
  )
}

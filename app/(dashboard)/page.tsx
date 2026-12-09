import type { Metadata } from "next"

import { HomeHeroTransition } from "@/components/dashboard/HomeHeroTransition"
import { HeroBanner } from "@/components/dashboard/HeroBanner"
import { FavoriteTools } from "@/components/dashboard/FavoriteTools"
import { RecentTools } from "@/components/dashboard/RecentTools"
import { TipsSection } from "@/components/dashboard/TipsSection"
import { ToolSearch } from "@/components/dashboard/ToolSearch"
import {
  SectionShortcuts,
  ToolsSection,
} from "@/components/dashboard/ToolsSection"
import { sectionsWithTools } from "@/data/sections"
import { getSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Home",
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>
}) {
  const user = (await getSession())?.user ?? null
  const { category } = await searchParams
  const selected =
    sectionsWithTools.find((item) => item.id === category)?.id ?? "all"
  const displayName = user?.name.trim().split(/\s+/)[0]

  return (
    <HomeHeroTransition isSignedIn={Boolean(user)}>
      <div className="space-y-5">
        <HeroBanner userName={displayName} />
        <ToolSearch className="w-full sm:max-w-lg" />
        <SectionShortcuts filter={selected} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <RecentTools />
        <FavoriteTools />
      </div>
      <ToolsSection filter={selected} />
      <TipsSection />
    </HomeHeroTransition>
  )
}

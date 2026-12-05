import type { Metadata } from "next"

import { HeroBanner } from "@/components/dashboard/HeroBanner"
import { QuickAccess } from "@/components/dashboard/QuickAccess"
import { RecentTools } from "@/components/dashboard/RecentTools"
import { TipsSection } from "@/components/dashboard/TipsSection"
import { ToolsSection } from "@/components/dashboard/ToolsSection"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Dashboard",
}

export default async function DashboardPage() {
  const { user } = await requireSession()
  const displayName = user.name.trim().split(/\s+/)[0] || user.name

  return (
    <>
      <HeroBanner userName={displayName} />
      <RecentTools />
      <QuickAccess />
      <ToolsSection />
      <TipsSection />
    </>
  )
}

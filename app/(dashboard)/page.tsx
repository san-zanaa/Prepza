import type { Metadata } from "next"

import { HomeHeroTransition } from "@/components/dashboard/HomeHeroTransition"
import { HeroBanner } from "@/components/dashboard/HeroBanner"
import { FaqSection } from "@/components/dashboard/FaqSection"
import { FavoriteTools } from "@/components/dashboard/FavoriteTools"
import { FeaturedTools } from "@/components/dashboard/FeaturedTools"
import { HowItWorks } from "@/components/dashboard/HowItWorks"
import { RecentTools } from "@/components/dashboard/RecentTools"
import { StudyStreakPanel } from "@/components/dashboard/StudyStreakPanel"
import { Destination } from "@/components/dashboard/Destination"
import { getSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Home",
}

export default async function DashboardPage() {
  const user = (await getSession())?.user ?? null
  const displayName = user?.name.trim().split(/\s+/)[0]

  return (
    <HomeHeroTransition user={user}>
      <Destination id="overview" align="center" size="xl" spacious>
        <div className="space-y-6">
          <HeroBanner userName={displayName} />
          <StudyStreakPanel user={user} />
        </div>
      </Destination>

      <Destination id="featured" align="center" size="full" spacious>
        <FeaturedTools />
      </Destination>

      <Destination id="workspace" size="xl" spacious>
        <div className="grid items-stretch gap-4 sm:gap-5 md:grid-cols-2">
          <RecentTools />
          <FavoriteTools />
        </div>
      </Destination>

      <Destination id="how-it-works" align="center" size="xl" spacious>
        <HowItWorks />
      </Destination>

      <Destination id="faq" align="center" size="lg" spacious>
        <FaqSection />
      </Destination>
    </HomeHeroTransition>
  )
}

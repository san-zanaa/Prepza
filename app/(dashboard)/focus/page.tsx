import type { Metadata } from "next"

import { StudySection } from "@/components/dashboard/study/StudySection"
import { en } from "@/data/translations"
import { getSession } from "@/lib/session"

export const metadata: Metadata = { title: en["nav.focus"] }

export default async function FocusPage() {
  const user = (await getSession())?.user
  return <StudySection user={user ? { id: user.id } : null} />
}

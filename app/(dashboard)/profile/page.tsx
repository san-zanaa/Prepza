import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { ProfileManager } from "@/components/profile/ProfileManager"
import { getSession } from "@/lib/session"

export const metadata: Metadata = { title: "My profile" }

export default async function ProfilePage() {
  const session = await getSession()
  if (!session) redirect("/sign-in?next=%2Fprofile")

  return <ProfileManager key={session.user.id} user={session.user} />
}

import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/AuthCard"
import { getAuthReturnPath } from "@/lib/auth-return-path"

export const metadata: Metadata = {
  title: "Create account",
}

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[]
    social?: string | string[]
  }>
}) {
  const { next, social } = await searchParams
  return (
    <AuthCard
      initialMode="sign-up"
      returnPath={getAuthReturnPath(next)}
      socialFailed={social === "failed"}
    />
  )
}

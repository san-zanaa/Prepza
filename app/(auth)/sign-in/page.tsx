import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/AuthCard"
import { getAuthReturnPath } from "@/lib/auth-return-path"

export const metadata: Metadata = {
  title: "Sign in",
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[]
    social?: string | string[]
    error?: string | string[]
  }>
}) {
  const { next, social, error } = await searchParams
  return (
    <AuthCard
      initialMode="sign-in"
      returnPath={getAuthReturnPath(next)}
      socialFailed={social === "failed"}
      socialError={typeof error === "string" ? error : undefined}
    />
  )
}

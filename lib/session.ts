import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getApiOrigin } from "@/lib/api-origin"
import type { SessionUser } from "@/types"

type Session = {
  user: SessionUser
  session: { id: string; userId: string; expiresAt: string }
}

export const getSession = cache(async (): Promise<Session | null> => {
  const cookie = (await headers()).get("cookie")
  if (!cookie) return null

  const endpoint = getApiOrigin() + "/api/auth/get-session"
  try {
    const response = await fetch(endpoint, {
      headers: { cookie },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) return null
    return await response.json()
  } catch {
    // Keep protected routes closed and the sign-in page reachable during an outage.
    return null
  }
})

export async function requireSession(): Promise<{
  user: SessionUser
  session: Session["session"]
}> {
  const result = await getSession()
  if (!result) {
    redirect("/sign-in")
  }
  return {
    user: {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      image: result.user.image,
    },
    session: result.session,
  }
}

import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import type { SessionUser } from "@/types"


export const getSession = cache(async () => {
  return auth.api.getSession({
    headers: await headers(),
  })
})

export async function requireSession(): Promise<{
  user: SessionUser
  session: NonNullable<Awaited<ReturnType<typeof getSession>>>["session"]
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

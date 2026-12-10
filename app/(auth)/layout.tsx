import { redirect } from "next/navigation"

import { AuthBranding } from "@/components/auth/AuthBranding"
import { getSession } from "@/lib/session"

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (session) redirect("/")

  return (
    <div className="relative z-10 grid min-h-svh grid-rows-[auto_1fr] bg-background lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:grid-rows-1">
      <AuthBranding />
      <main className="grid min-w-0 items-center justify-items-center px-4 py-8 sm:px-8 sm:py-12">
        <div className="w-full max-w-[28rem]">{children}</div>
      </main>
    </div>
  )
}

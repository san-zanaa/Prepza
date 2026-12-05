import { redirect } from "next/navigation"
import { GraduationCap } from "lucide-react"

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
    <div className="flex min-h-svh flex-col lg:flex-row">
      <AuthBranding />
      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="size-5" aria-hidden />
            </span>
            <span className="text-lg font-semibold tracking-tight">Prepza</span>
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}

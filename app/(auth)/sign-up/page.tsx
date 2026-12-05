import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/AuthCard"

export const metadata: Metadata = {
  title: "Create account",
}

export default function SignUpPage() {
  return <AuthCard initialMode="sign-up" />
}

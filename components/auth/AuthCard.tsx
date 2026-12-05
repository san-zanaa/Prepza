"use client"

import { useState } from "react"
import Link from "next/link"

import { SignInForm } from "@/components/auth/SignInForm"
import { SignUpForm } from "@/components/auth/SignUpForm"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useTranslations } from "@/contexts/PreferencesContext"

type AuthCardProps = {
  initialMode: "sign-in" | "sign-up"
}

export function AuthCard({ initialMode }: AuthCardProps) {
  const { t } = useTranslations()
  const [mode, setMode] = useState(initialMode)

  return (
    <Card className="border-border/80 shadow-[var(--shadow-card)]">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl">
          {mode === "sign-in" ? t("auth.welcomeBack") : t("auth.createTitle")}
        </CardTitle>
        <CardDescription>
          {mode === "sign-in" ? t("auth.signInSub") : t("auth.signUpSub")}
        </CardDescription>
      </CardHeader>
      <div className="p-5 pt-3">
        {mode === "sign-in" ? (
          <SignInForm onSwitchToSignUp={() => setMode("sign-up")} />
        ) : (
          <SignUpForm onSwitchToSignIn={() => setMode("sign-in")} />
        )}
      </div>
      <div className="border-t border-border px-5 py-3.5 text-center text-xs text-muted-foreground">
        <Link href="/" className="hover:text-brand hover:underline">
          {t("auth.backToHome")}
        </Link>
      </div>
    </Card>
  )
}

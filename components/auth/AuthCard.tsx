"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { SignInForm } from "@/components/auth/SignInForm"
import { SignUpForm } from "@/components/auth/SignUpForm"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getSocialCallbackErrorKey } from "@/lib/auth-errors"

type AuthCardProps = {
  initialMode: "sign-in" | "sign-up"
  returnPath: string
  socialFailed?: boolean
  /** `?error=` code Better Auth appended to the social callback URL. */
  socialError?: string
}

export function AuthCard({
  initialMode,
  returnPath,
  socialFailed,
  socialError,
}: AuthCardProps) {
  const { t } = useTranslations()
  const [mode, setMode] = useState(initialMode)

  return (
    <Card className="rounded-2xl">
      <CardHeader className="gap-2 px-5 pt-6 pb-5 sm:px-8 sm:pt-8">
        <h1 className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
          {mode === "sign-in" ? t("auth.welcomeBack") : t("auth.createTitle")}
        </h1>
        <CardDescription>
          {mode === "sign-in" ? t("auth.signInSub") : t("auth.signUpSub")}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-5 pb-6 sm:px-8">
        {mode === initialMode && socialFailed && (
          <p
            role="alert"
            className="mb-3 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          >
            {t(getSocialCallbackErrorKey(socialError))}
          </p>
        )}
        {mode === "sign-in" ? (
          <SignInForm
            returnPath={returnPath}
            onSwitchToSignUp={() => setMode("sign-up")}
          />
        ) : (
          <SignUpForm
            returnPath={returnPath}
            onSwitchToSignIn={() => setMode("sign-in")}
          />
        )}
      </CardContent>
      <CardFooter className="justify-center rounded-b-2xl border-t border-border bg-muted/40 px-5 py-2 text-sm text-muted-foreground">
        <Link
          href="/"
          className="inline-flex min-h-9 items-center gap-2 rounded-md px-2 hover:text-brand hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          {t("auth.backToHome")}
        </Link>
      </CardFooter>
    </Card>
  )
}

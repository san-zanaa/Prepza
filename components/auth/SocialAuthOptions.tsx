"use client"

import { useState } from "react"
import { ArrowUpRight, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getAuthErrorMessage } from "@/lib/auth-errors"
import { authClient } from "@/lib/auth-client"

const providers = [
  { id: "google", label: "auth.continueGoogle" },
  { id: "apple", label: "auth.continueApple" },
  { id: "github", label: "auth.continueGitHub" },
] as const

type SocialAuthOptionsProps = {
  mode: "sign-in" | "sign-up"
  returnPath: string
  disabled: boolean
  onPendingChange: (pending: boolean) => void
}

export function SocialAuthOptions({
  mode,
  returnPath,
  disabled,
  onPendingChange,
}: SocialAuthOptionsProps) {
  const { t } = useTranslations()
  const [socialPending, setSocialPending] = useState<
    (typeof providers)[number]["id"] | null
  >(null)
  const [error, setError] = useState<string | null>(null)

  async function signInWith(provider: (typeof providers)[number]["id"]) {
    if (disabled || socialPending) return
    setSocialPending(provider)
    onPendingChange(true)
    setError(null)
    const failure = new URL(`/${mode}`, window.location.origin)
    failure.searchParams.set("social", "failed")
    if (returnPath !== "/") failure.searchParams.set("next", returnPath)

    try {
      const { data, error: socialError } = await authClient.signIn.social({
        provider,
        requestSignUp: mode === "sign-up",
        callbackURL: new URL(returnPath, window.location.origin).href,
        errorCallbackURL: failure.href,
        disableRedirect: true,
      })
      if (data?.url && !socialError) {
        window.location.assign(data.url)
        return
      }
      setError(
        t(
          socialError?.status === 404
            ? "auth.socialUnavailable"
            : getAuthErrorMessage(socialError, "auth.socialFailed")
        )
      )
    } catch {
      setError(t("auth.error.network"))
    }
    setSocialPending(null)
    onPendingChange(false)
  }

  return (
    <>
      <div
        role="group"
        aria-label={t("auth.socialOptions")}
        className="grid gap-2"
      >
        {providers.map(({ id, label }) => {
          const Icon = socialPending === id ? Loader2 : ArrowUpRight
          return (
            <Button
              key={id}
              type="button"
              variant="outline"
              size="lg"
              className="min-h-11 justify-between bg-surface px-3.5 text-start whitespace-normal"
              disabled={disabled || socialPending !== null}
              onClick={() => void signInWith(id)}
            >
              {t(label)}
              <Icon
                className={
                  socialPending === id
                    ? "animate-spin text-brand"
                    : "text-muted-foreground"
                }
                aria-hidden
              />
            </Button>
          )
        })}
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
        <span className="h-px flex-1 bg-border" aria-hidden />
        {t(
          mode === "sign-up"
            ? "auth.orSignUpWithEmail"
            : "auth.orContinueWithEmail"
        )}
        <span className="h-px flex-1 bg-border" aria-hidden />
      </div>
    </>
  )
}

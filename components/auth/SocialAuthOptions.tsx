"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getAuthErrorMessage } from "@/lib/auth-errors"
import { authClient } from "@/lib/auth-client"

const providers = [
  { id: "google", label: "auth.continueGoogle" },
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
        let redirectUrl: URL
        try {
          redirectUrl = new URL(data.url)
        } catch {
          setError(t("auth.socialFailed"))
          return
        }

        const isHttps = redirectUrl.protocol === "https:"
        const isLocalHttp =
          redirectUrl.protocol === "http:" &&
          ["localhost", "127.0.0.1", "[::1]"].includes(redirectUrl.hostname)

        if (!isHttps && !isLocalHttp) {
          setError(t("auth.socialFailed"))
          return
        }

        window.location.replace(redirectUrl.href)
        return
      }
      setError(
        t(
          socialError?.code === "PROVIDER_NOT_FOUND" || socialError?.status === 404
            ? "auth.socialUnavailable"
            : getAuthErrorMessage(socialError, "auth.socialFailed")
        )
      )
    } catch {
      setError(t("auth.error.network"))
    } finally {
      setSocialPending(null)
      onPendingChange(false)
    }
  }

  return (
    <>
      <div
        role="group"
        aria-label={t("auth.socialOptions")}
        className="grid gap-2"
      >
        {providers.map(({ id, label }) => {
          return (
            <Button
              key={id}
              type="button"
              variant="outline"
              size="lg"
              className="relative min-h-12 justify-center border-[#cbd5e1] bg-white px-4 text-center font-medium text-[#3c4043] shadow-[0_1px_3px_rgb(60_64_67/0.2)] transition hover:border-[#9aaec8] hover:bg-[#f8faff] hover:shadow-[0_2px_6px_rgb(60_64_67/0.24)] focus-visible:ring-2 focus-visible:ring-[#4285f4]/40 dark:border-[#5f6368] dark:bg-white dark:text-[#3c4043] dark:hover:border-[#4285f4] dark:hover:bg-[#f8faff]"
              disabled={disabled || socialPending !== null}
              onClick={() => void signInWith(id)}
            >
              <span className="flex items-center justify-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-white" aria-hidden="true">
                  <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.65 5.94c4.47-4.13 7.12-10.2 7.12-17.59Z" />
                    <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.86l-7.65-5.94c-2.13 1.43-4.86 2.28-8.25 2.28-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
                  </svg>
                </span>
                {t(label)}
              </span>
              {socialPending === id && (
                <Loader2 className="absolute right-4 size-4 animate-spin text-[#4285f4]" aria-hidden />
              )}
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

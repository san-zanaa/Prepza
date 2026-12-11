"use client"

import { useState } from "react"
import { ArrowRight, Loader2 } from "lucide-react"

import { SocialAuthOptions } from "@/components/auth/SocialAuthOptions"
import { PasswordField } from "@/components/auth/PasswordField"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getAuthErrorMessage } from "@/lib/auth-errors"
import { authClient } from "@/lib/auth-client"

type SignInFormProps = {
  onSwitchToSignUp: () => void
  returnPath: string
}

export function SignInForm({ onSwitchToSignUp, returnPath }: SignInFormProps) {
  const { t } = useTranslations()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(true)
  const [pending, setPending] = useState(false)
  const [socialPending, setSocialPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || socialPending) return
    setError(null)

    if (!email.trim() || !password) {
      setError(t("auth.error.fillAll"))
      return
    }

    setPending(true)

    try {
      const { data, error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      })

      if (signInError) {
        setError(t(getAuthErrorMessage(signInError)))
        return
      }

      if (!data?.user) {
        setError(t("auth.error.generic"))
        return
      }

      window.location.replace(returnPath)
    } catch {
      setError(t("auth.error.network"))
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 [&_input:not([type=checkbox])]:h-11"
      noValidate
    >
      <SocialAuthOptions
        mode="sign-in"
        returnPath={returnPath}
        disabled={pending}
        onPendingChange={setSocialPending}
      />

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="sign-in-email"
          className="text-sm font-medium text-foreground"
        >
          {t("auth.email")}
        </label>
        <Input
          id="sign-in-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder={t("auth.emailPlaceholder")}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      <PasswordField
        label={t("auth.password")}
        value={password}
        onChange={setPassword}
        autoComplete="current-password"
        showToggleLabel={t("auth.showPassword")}
        hideToggleLabel={t("auth.hidePassword")}
      />

      <div className="flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="size-4 accent-[var(--primary)]"
          />
          {t("auth.rememberMe")}
        </label>
      </div>

      <Button
        type="submit"
        disabled={pending || socialPending}
        size="lg"
        className="min-h-11 w-full"
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {t("auth.signingIn")}
          </>
        ) : (
          <>
            {t("auth.signIn")}
            <ArrowRight className="size-4" aria-hidden />
          </>
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {t("auth.noAccount")}{" "}
        <button
          type="button"
          disabled={pending || socialPending}
          onClick={onSwitchToSignUp}
          className="font-medium text-brand hover:underline focus-visible:outline-2 focus-visible:outline-primary"
        >
          {t("auth.signUp")}
        </button>
      </p>
    </form>
  )
}

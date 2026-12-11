"use client"

import { useState } from "react"
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react"

import { SocialAuthOptions } from "@/components/auth/SocialAuthOptions"
import { PasswordField } from "@/components/auth/PasswordField"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getAuthErrorMessage } from "@/lib/auth-errors"
import { authClient } from "@/lib/auth-client"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type SignUpFormProps = {
  onSwitchToSignIn: () => void
  returnPath: string
}

export function SignUpForm({ onSwitchToSignIn, returnPath }: SignUpFormProps) {
  const { t } = useTranslations()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [pending, setPending] = useState(false)
  const [socialPending, setSocialPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || socialPending) return
    setError(null)
    setSuccess(null)

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      setError(t("auth.error.fillAll"))
      return
    }

    if (trimmedName.length < 2) {
      setError(t("auth.error.nameShort"))
      return
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError(t("auth.error.emailInvalid"))
      return
    }

    if (password.length < 8) {
      setError(t("auth.error.passwordShort"))
      return
    }

    if (password !== confirmPassword) {
      setError(t("auth.error.passwordMismatch"))
      return
    }

    setPending(true)

    try {
      const { data, error: signUpError } = await authClient.signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
      })

      if (signUpError) {
        setError(t(getAuthErrorMessage(signUpError, "auth.error.signUpFailed")))
        return
      }

      if (!data?.user) {
        setError(t("auth.error.signUpFailed"))
        return
      }

      setSuccess(t("auth.signUpSuccess"))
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
      className="flex flex-col gap-4 [&_input]:h-11"
      noValidate
    >
      <SocialAuthOptions
        mode="sign-up"
        returnPath={returnPath}
        disabled={pending}
        onPendingChange={setSocialPending}
      />

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="sign-up-name"
          className="text-sm font-medium text-foreground"
        >
          {t("auth.fullName")}
        </label>
        <Input
          id="sign-up-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder={t("auth.namePlaceholder")}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="sign-up-email"
          className="text-sm font-medium text-foreground"
        >
          {t("auth.email")}
        </label>
        <Input
          id="sign-up-email"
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
        autoComplete="new-password"
        placeholder={t("auth.passwordPlaceholder")}
        showToggleLabel={t("auth.showPassword")}
        hideToggleLabel={t("auth.hidePassword")}
      />

      <PasswordField
        label={t("auth.confirmPassword")}
        value={confirmPassword}
        onChange={setConfirmPassword}
        autoComplete="new-password"
        showToggleLabel={t("auth.showPassword")}
        hideToggleLabel={t("auth.hidePassword")}
      />

      <p className="text-xs leading-relaxed text-muted-foreground">
        {t("auth.passwordHint")}
      </p>

      {error ? (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      {success ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2.5 text-sm text-positive"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          {success}
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={pending || socialPending}
        size="lg"
        className="min-h-11 w-full"
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {t("auth.creatingAccount")}
          </>
        ) : (
          <>
            {t("auth.signUp")}
            <ArrowRight className="size-4" aria-hidden />
          </>
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {t("auth.haveAccount")}{" "}
        <button
          type="button"
          disabled={pending || socialPending}
          onClick={onSwitchToSignIn}
          className="font-medium text-brand hover:underline focus-visible:outline-2 focus-visible:outline-primary"
        >
          {t("auth.signIn")}
        </button>
      </p>
    </form>
  )
}

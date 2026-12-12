import type { TranslationKey } from "@/data/translations"


interface AuthClientError {
  code?: string
  status?: number
}

export function getAuthErrorMessage(
  error: AuthClientError | null | undefined,
  fallback: TranslationKey = "auth.error.generic"
): TranslationKey {
  if (!error) return fallback

  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "INVALID_EMAIL":
    case "INVALID_PASSWORD":
    case "EMAIL_NOT_VERIFIED":
      return "auth.error.invalidCredentials"
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "auth.error.emailExists"
    case "PASSWORD_TOO_SHORT":
      return "auth.error.passwordShort"
    default:
      break
  }

  if (error.status === 429) return "auth.error.rateLimited"
  if (error.status === 0) return "auth.error.network"
  if (error.status && error.status >= 500) return "auth.error.network"

  return fallback
}

/**
 * Better Auth appends `?error=<code>` to the `errorCallbackURL` when the
 * OAuth callback itself fails (see `errorCallbackURL` in SocialAuthOptions).
 * Turns those machine-readable codes into a message the user can act on.
 */
export function getSocialCallbackErrorKey(code?: string | null): TranslationKey {
  switch (code) {
    case "account_not_linked":
      return "auth.error.accountExistsPassword"
    case "access_denied":
      return "auth.error.signInCancelled"
    case "state_not_found":
    case "state_mismatch":
    case "state_invalid":
      return "auth.error.signInExpired"
    case "oauth_provider_not_found":
      return "auth.socialUnavailable"
    default:
      return "auth.socialFailed"
  }
}

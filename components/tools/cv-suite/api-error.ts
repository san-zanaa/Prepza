import type { TranslationKey } from "@/data/translations"
import { CvApiError } from "@/lib/cv-storage"

/** Maps a storage/API failure to a friendly, localizable message key. */
export function cvApiErrorKey(
  error: unknown,
  fallback: TranslationKey
): TranslationKey {
  if (error instanceof CvApiError) {
    if (error.status === 401) return "cv.error.session"
    if (error.status === 404 && fallback !== "cv.error.api")
      return "cv.error.missing"
    if (error.status === 409) return "cv.error.conflict"
    if (error.status === 413) return "cv.error.large"
  }
  return fallback
}

import { useTranslations } from "@/contexts/PreferencesContext"
import type { emailGeneratorEn } from "@/data/email-generator/translations"

type Label =
  keyof typeof emailGeneratorEn extends `emailGenerator.${infer Name}`
    ? Name
    : never

export function useEmailText() {
  const { t, language } = useTranslations()
  const label = (key: Label) => t(`emailGenerator.${key}`)
  return { label, language }
}

export const actionClass =
  "h-auto min-h-11 px-3.5 py-2 text-center whitespace-normal"
export const selectClass =
  "min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60 aria-invalid:border-destructive"
export const textareaClass =
  "w-full resize-y rounded-lg border border-border bg-background px-3.5 py-2 text-sm leading-relaxed outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 disabled:opacity-60 aria-invalid:border-destructive"

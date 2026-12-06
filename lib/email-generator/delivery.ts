import type { EmailDraft } from "../../data/email-generator/schema.ts"
import { validRecipient } from "./validation.ts"

export function formatEmailForCopy({ subject, body }: EmailDraft) {
  return [subject, body].filter((part) => part.trim()).join("\n\n")
}

export function gmailCompose(draft: EmailDraft, recipient: string) {
  if (!validRecipient(recipient)) return { error: "invalidEmail" } as const
  const url = new URL("https://mail.google.com/mail/")
  url.searchParams.set("view", "cm")
  url.searchParams.set("fs", "1")
  if (recipient.trim()) url.searchParams.set("to", recipient.trim())
  url.searchParams.set("su", draft.subject)
  url.searchParams.set("body", draft.body)
  const href = url.toString()
  // Keep long payloads usable via the clipboard in browsers and webmail.
  return href.length <= 16000
    ? ({ href } as const)
    : ({ error: "gmailTooLong" } as const)
}

export async function copyText(value: string) {
  if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable")
  await navigator.clipboard.writeText(value)
}

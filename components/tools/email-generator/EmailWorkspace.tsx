import { useRef, type Ref } from "react"
import {
  ArrowUpRight,
  Clipboard,
  Mail,
  RefreshCw,
  TextCursorInput,
  Trash2,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  editorLimits,
  type EmailDraft,
  type Style,
} from "@/data/email-generator/schema"
import { cn } from "@/lib/utils"
import {
  copyText,
  formatEmailForCopy,
  gmailCompose,
} from "@/lib/email-generator/delivery"
import { actionClass, textareaClass, useEmailText } from "./shared"

export type NoticeKey =
  | "subjectCopied"
  | "emailCopied"
  | "copyError"
  | "generated"
  | "generationError"
  | "formError"
  | "cleared"
  | "resetDone"

export function EmailWorkspace({
  formId,
  draft,
  style,
  recipient,
  changed,
  busy,
  heading,
  onEdit,
  onClear,
  onNotice,
}: {
  formId: string
  draft?: EmailDraft
  style?: Style
  recipient: string
  changed: boolean
  busy: boolean
  heading: Ref<HTMLHeadingElement>
  onEdit: (change: Partial<EmailDraft>) => void
  onClear: () => void
  onNotice: (key: NoticeKey, error?: boolean) => void
}) {
  const { label } = useEmailText()
  const subject = useRef<HTMLInputElement>(null)
  const body = useRef<HTMLTextAreaElement>(null)
  const lang = style === "banglaFormal" ? "bn" : "en"

  async function copy(part: "subject" | "email", text: string) {
    try {
      await copyText(text)
      onNotice(part === "subject" ? "subjectCopied" : "emailCopied")
    } catch {
      const field = part === "subject" ? subject.current : body.current
      field?.focus()
      field?.select()
      onNotice("copyError", true)
    }
  }

  if (!draft)
    return (
      <Card className="min-w-0 p-4 sm:p-6">
        <h2
          ref={heading}
          tabIndex={-1}
          className="text-lg font-semibold focus:outline-none"
        >
          {label("editHeading")}
        </h2>
        <div className="mt-4 grid justify-items-center gap-2 rounded-xl border border-dashed border-border bg-background px-4 py-7 text-center">
          <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-brand">
            <Mail aria-hidden className="size-5" />
          </span>
          <p className="font-semibold">{label("emptyTitle")}</p>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {label("emptyHelp")}
          </p>
        </div>
      </Card>
    )

  const gmail =
    draft.subject.trim() && draft.body.trim()
      ? gmailCompose(draft, recipient)
      : null
  return (
    <Card className="min-w-0 space-y-4 p-4 sm:p-6" aria-busy={busy}>
      <header>
        <h2
          ref={heading}
          tabIndex={-1}
          className="text-lg font-semibold focus:outline-none"
        >
          {label("editHeading")}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {label("editHelp")}
        </p>
      </header>
      {changed && (
        <p
          role="status"
          className="rounded-lg border border-border bg-background p-2.5 text-sm text-muted-foreground"
        >
          {label("changed")}
        </p>
      )}
      <label className="block space-y-1.5 text-sm font-medium">
        <span className="block">{label("subject")}</span>
        <Input
          ref={subject}
          lang={lang}
          value={draft.subject}
          maxLength={editorLimits.subject}
          disabled={busy}
          onChange={(event) => onEdit({ subject: event.target.value })}
        />
      </label>
      <label className="block space-y-1.5 text-sm font-medium">
        <span className="block">{label("body")}</span>
        <textarea
          ref={body}
          lang={lang}
          rows={12}
          value={draft.body}
          maxLength={editorLimits.body}
          disabled={busy}
          className={textareaClass}
          onChange={(event) => onEdit({ body: event.target.value })}
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className={actionClass}
          disabled={busy || !draft.subject.trim()}
          onClick={() => void copy("subject", draft.subject)}
        >
          <Clipboard aria-hidden />
          {label("copySubject")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={actionClass}
          disabled={busy || !draft.body.trim()}
          onClick={() => void copy("email", formatEmailForCopy(draft))}
        >
          <Clipboard aria-hidden />
          {label("copyEmail")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className={actionClass}
          disabled={busy || !draft.body.length}
          onClick={() => {
            body.current?.focus()
            body.current?.select()
          }}
        >
          <TextCursorInput aria-hidden />
          {label("selectBody")}
        </Button>
      </div>
      <div className="space-y-2 border-t border-border pt-4">
        <div className="flex flex-wrap gap-2">
          {gmail?.href && !busy ? (
            <a
              href={gmail.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants(), actionClass)}
            >
              {label("gmail")}
              <ArrowUpRight aria-hidden />
            </a>
          ) : (
            <Button type="button" disabled className={actionClass}>
              {label("gmail")}
              <ArrowUpRight aria-hidden />
            </Button>
          )}
          <Button
            type="submit"
            form={formId}
            variant="outline"
            className={actionClass}
            disabled={busy}
          >
            <RefreshCw aria-hidden />
            {label("regenerate")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            className={actionClass}
            disabled={busy}
            onClick={onClear}
          >
            <Trash2 aria-hidden />
            {label("clear")}
          </Button>
        </div>
        <p
          className={cn(
            "text-xs",
            gmail?.error ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {label(gmail?.error ?? "gmailHint")}
        </p>
      </div>
    </Card>
  )
}

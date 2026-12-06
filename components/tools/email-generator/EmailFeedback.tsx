import { useEffect, useId, useRef } from "react"
import { CheckCircle2, CircleAlert, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { actionClass, useEmailText } from "./shared"
import type { NoticeKey } from "./EmailWorkspace"

export type Confirmation = "clear" | "reset" | "regenerate"
export type Notice = { key: NoticeKey; error: boolean }

const prompts = {
  clear: "confirmClear",
  reset: "confirmReset",
  regenerate: "confirmRegenerate",
} as const

export function EmailConfirmation({
  action,
  onCancel,
  onConfirm,
}: {
  action: Confirmation
  onCancel: () => void
  onConfirm: () => void
}) {
  const { label } = useEmailText()
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-prompt`}
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border border-border bg-surface p-5 text-foreground shadow-xl backdrop:bg-black/55"
    >
      <h2 id={`${id}-title`} className="text-lg font-semibold">
        {label(action)}
      </h2>
      <p id={`${id}-prompt`} className="mt-2 text-sm text-muted-foreground">
        {label(prompts[action])}
      </p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          autoFocus
          variant="outline"
          className={actionClass}
          onClick={onCancel}
        >
          {label("cancel")}
        </Button>
        <Button
          type="button"
          variant={action === "regenerate" ? "default" : "destructive"}
          className={actionClass}
          onClick={onConfirm}
        >
          {label(action)}
        </Button>
      </div>
    </dialog>
  )
}

export function EmailToast({
  notice,
  onDismiss,
}: {
  notice: Notice | null
  onDismiss: () => void
}) {
  const { label } = useEmailText()
  useEffect(() => {
    if (!notice || notice.error) return
    const timer = window.setTimeout(onDismiss, 4500)
    return () => window.clearTimeout(timer)
  }, [notice, onDismiss])

  if (!notice) return null
  const Icon = notice.error ? CircleAlert : CheckCircle2
  return (
    <div className="fixed inset-x-3 bottom-4 z-40 flex max-w-sm items-center gap-2.5 rounded-xl border border-border bg-surface p-3 text-foreground shadow-lg sm:inset-s-auto sm:inset-e-6">
      <Icon
        aria-hidden
        className={`size-5 shrink-0 ${notice.error ? "text-destructive" : "text-positive"}`}
      />
      <p
        role={notice.error ? "alert" : "status"}
        className="min-w-0 flex-1 text-sm font-medium"
      >
        {label(notice.key)}
      </p>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={label("dismiss")}
        onClick={onDismiss}
      >
        <X aria-hidden />
      </Button>
    </div>
  )
}

import { useEffect, useId, useRef } from "react"
import { Check, CircleAlert, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { action, useProductivityText } from "./shared"

export type CounterNotice = { key: "copied" | "copyError" | "downloadError" }

export function ClearTextDialog({
  onCancel,
  onClear,
}: {
  onCancel: () => void
  onClear: () => void
}) {
  const { label } = useProductivityText()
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
      aria-describedby={`${id}-detail`}
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border border-border bg-surface p-5 text-foreground shadow-xl backdrop:bg-black/55"
    >
      <h3 id={`${id}-title`} className="text-lg font-semibold">
        {label("clear")}
      </h3>
      <p id={`${id}-detail`} className="mt-2 text-sm text-muted-foreground">
        {label("confirmClear")}
      </p>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          autoFocus
          variant="outline"
          className={action}
          onClick={onCancel}
        >
          {label("cancel")}
        </Button>
        <Button
          type="button"
          variant="destructive"
          className={action}
          onClick={onClear}
        >
          {label("clear")}
        </Button>
      </div>
    </dialog>
  )
}

export function CounterToast({
  notice,
  dismiss,
}: {
  notice: CounterNotice | null
  dismiss: () => void
}) {
  const { label } = useProductivityText()
  useEffect(() => {
    if (notice?.key !== "copied") return
    const timeout = window.setTimeout(dismiss, 4500)
    return () => window.clearTimeout(timeout)
  }, [dismiss, notice])
  if (!notice) return null
  const error = notice.key !== "copied"
  const Icon = error ? CircleAlert : Check
  return (
    <div className="fixed inset-x-3 bottom-4 z-40 flex max-w-sm items-center gap-2.5 rounded-xl border border-border bg-surface p-3 shadow-lg sm:start-auto sm:end-6">
      <Icon
        aria-hidden
        className={`size-5 shrink-0 ${error ? "text-destructive" : "text-positive"}`}
      />
      <p
        role={error ? "alert" : "status"}
        className="min-w-0 flex-1 text-sm font-medium"
      >
        {label(notice.key)}
      </p>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={label("dismiss")}
        onClick={dismiss}
      >
        <X aria-hidden />
      </Button>
    </div>
  )
}

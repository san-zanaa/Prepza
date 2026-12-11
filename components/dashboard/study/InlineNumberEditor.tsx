"use client"

import { useCallback, useId, useRef, useState, type ReactNode } from "react"
import { Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"

export function InlineNumberEditor({
  label,
  value,
  min,
  max,
  integer = false,
  disabled = false,
  readout,
  readoutSuffix,
  editLabel,
  onSave,
}: {
  label: string
  value: number
  min: number
  max: number
  integer?: boolean
  disabled?: boolean
  readout?: ReactNode
  readoutSuffix?: ReactNode
  editLabel?: string
  onSave: (value: number) => Promise<boolean>
}) {
  const { t, language } = useTranslations()
  const [draft, setDraft] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const errorId = useId()
  const display = localizeNumber(value, language)
  const normalized =
    draft
      ?.trim()
      .replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6)) ?? ""
  const number = Number(normalized)
  const valid =
    /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized) &&
    number >= min &&
    number <= max &&
    (!integer || /^\d+$/.test(normalized))
  const focusInput = useCallback(
    (element: HTMLInputElement | null) => element?.focus(),
    []
  )

  function close() {
    setDraft(null)
    window.requestAnimationFrame(() => trigger.current?.focus())
  }

  return (
    <div className="min-w-0 space-y-1">
      {!readout && <p className="text-sm text-muted-foreground">{label}</p>}
      {draft === null ? (
        <div
          className={
            readout ? "flex items-center justify-center gap-1" : undefined
          }
        >
          {readout}
          <Button
            ref={trigger}
            type="button"
            variant="ghost"
            disabled={disabled}
            size={readout ? "icon" : "default"}
            className={
              readout
                ? "size-10 shrink-0 sm:size-11"
                : "-ms-2 h-auto min-h-9 gap-2 px-2 text-xl font-semibold tabular-nums"
            }
            aria-label={
              editLabel ??
              `${t("study.editValue").replace("{label}", label)} (${display})`
            }
            onClick={() => setDraft(display)}
          >
            {!readout && display}
            <Pencil
              className={readout ? "size-5 text-brand" : "size-3.5 text-brand"}
              aria-hidden
            />
          </Button>
          {readoutSuffix}
        </div>
      ) : (
        <form
          className={
            readout ? "mx-auto w-full max-w-44 space-y-1.5" : "space-y-2"
          }
          onSubmit={async (event) => {
            event.preventDefault()
            if (!valid || saving || disabled) return
            setSaving(true)
            try {
              if (await onSave(number)) close()
            } finally {
              setSaving(false)
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !saving) {
              event.preventDefault()
              close()
            }
          }}
        >
          <Input
            type="text"
            inputMode={integer ? "numeric" : "decimal"}
            aria-label={label}
            aria-invalid={!valid}
            aria-describedby={!valid ? errorId : undefined}
            value={draft}
            disabled={saving}
            onChange={(event) => setDraft(event.target.value)}
            ref={focusInput}
            className={readout ? "mx-auto h-8 max-w-20 text-center" : undefined}
          />
          {!valid && (
            <p id={errorId} role="status" className="text-xs text-destructive">
              {t(integer ? "study.pomodoro.settingsRange" : "study.goalInvalid")
                .replace("{min}", localizeNumber(min, language))
                .replace("{max}", localizeNumber(max, language))}
            </p>
          )}
          <div
            className={
              readout
                ? "flex flex-wrap justify-center gap-1.5"
                : "flex flex-wrap gap-1.5"
            }
          >
            <Button
              type="submit"
              size="sm"
              disabled={!valid || saving || disabled}
            >
              {t(saving ? "study.saving" : "study.saveValue")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={saving}
              onClick={close}
            >
              {t("study.cancelEdit")}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

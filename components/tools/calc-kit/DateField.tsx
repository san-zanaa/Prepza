"use client"
import { useId, useRef, useState, type ChangeEvent } from "react"
import { CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import type { DateError } from "@/lib/age-calculator"

type DateFieldProps = { label: string; value: string; error?: DateError; onChange: (value: string) => void; currentYear: number }

export function DateField({
  label,
  value,
  error,
  currentYear,
  onChange,
}: DateFieldProps) {
  const { t, language } = useTranslations()
  const id = useId()
  const picker = useRef<HTMLInputElement>(null)
  const [touched, setTouched] = useState(false)
  const isoParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  const display = isoParts
    ? `${isoParts[3]}/${isoParts[2]}/${isoParts[1]}`
    : value
  const message =
    error && (touched || error !== "required")
      ? t(`age.${error}`)
          .replace("{min}", localizeNumber(1900, language))
          .replace("{max}", localizeNumber(currentYear, language))
      : null

  function typeDate(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const normalized = input.value.replace(/[\u09e6-\u09ef]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x09e6)
    )
    const digits = normalized.replace(/\D/g, "").slice(0, 8)
    const segments = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)]
    const formatted = segments.filter(Boolean).join("/")
    const digitsBeforeCaret = normalized
      .slice(0, input.selectionStart ?? normalized.length)
      .replace(/\D/g, "").length

    setTouched(true)
    onChange(
      digits.length === 8
        ? `${segments[2]}-${segments[1]}-${segments[0]}`
        : formatted
    )

    if (input.value !== formatted) {
      // Keep the caret next to the same digit when formatting changes the text.
      let caret = 0
      let remaining = digitsBeforeCaret
      while (caret < formatted.length && remaining > 0) {
        if (formatted[caret] !== "/") remaining--
        caret++
      }
      requestAnimationFrame(() => {
        if (input.value === formatted && document.activeElement === input)
          input.setSelectionRange(caret, caret)
      })
    }
  }

  function openPicker() {
    const nativeDate = picker.current
    if (!nativeDate) return
    if (typeof nativeDate.showPicker === "function") {
      nativeDate.showPicker()
    } else {
      nativeDate.focus()
      nativeDate.click()
    }
  }

  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative flex min-w-0 items-center gap-2">
        <Input
          id={id}
          type="text"
          inputMode="numeric"
          placeholder="dd/mm/yyyy"
          value={display}
          required
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? `${id}-error` : undefined}
          onChange={typeDate}
          onBlur={() => setTouched(true)}
          className="min-w-0"
        />
        <input
          ref={picker}
          type="date"
          aria-hidden="true"
          tabIndex={-1}
          value={isoParts ? value : ""}
          min="1900-01-01"
          max={`${currentYear}-12-31`}
          onChange={(event) => {
            setTouched(true)
            onChange(event.currentTarget.value)
          }}
          className="pointer-events-none absolute inset-e-0 top-0 size-11 opacity-0"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-11"
          aria-label={t("age.openCalendar").replace("{field}", () => label)}
          onClick={openPicker}
        >
          <CalendarDays aria-hidden />
        </Button>
      </div>
      {message && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {message}
        </p>
      )}
    </div>
  )
}


import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
} from "react"
import { CalendarDays } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import type { DateError } from "@/lib/age-calculator"

export type BirthDetails = { date: string; time: string; name: string }

export const emptyBirth: BirthDetails = { date: "", time: "", name: "" }

type FieldProps = {
  label: string
  value: string
  error?: DateError
  required?: boolean
  hint?: string
  onChange: (value: string) => void
}

function TimeField({
  label,
  value,
  required,
  hint,
  onChange,
  error,
}: FieldProps) {
  const { t } = useTranslations()
  const id = useId()
  const [touched, setTouched] = useState(false)
  const [badInput, setBadInput] = useState(false)
  const visibleError = !value && badInput ? "invalidTime" : error
  const message =
    visibleError && (touched || visibleError !== "required")
      ? t(`age.${visibleError}`)
      : null

  function recordValidity(
    event: ChangeEvent<HTMLInputElement> | FocusEvent<HTMLInputElement>
  ) {
    setTouched(true)
    setBadInput(event.currentTarget.validity.badInput)
  }

  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <Input
        id={id}
        type="time"
        value={value}
        required={required}
        aria-invalid={message ? true : undefined}
        aria-describedby={
          message ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
        onChange={(event) => {
          recordValidity(event)
          onChange(event.currentTarget.value)
        }}
        onBlur={recordValidity}
        className="max-w-full min-w-0"
      />
      {message ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {message}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

type DateFieldProps = Pick<
  FieldProps,
  "label" | "value" | "error" | "onChange"
> & {
  currentYear: number
}

function DateField({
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
    const normalized = input.value.replace(/[?-?]/g, (digit) =>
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

export function BirthInputs({
  birth,
  person,
  error,
  currentYear,
  onChange,
}: {
  birth: BirthDetails
  person?: string
  error?: DateError
  currentYear: number
  onChange: (birth: BirthDetails) => void
}) {
  const { t } = useTranslations()
  const nameId = useId()
  const timeError = error === "invalidTime" ? error : undefined

  return (
    <fieldset className="min-w-0 space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-5">
      {person && (
        <>
          <legend className="px-1.5 text-sm font-semibold">{person}</legend>
          <div className="space-y-1.5">
            <label htmlFor={nameId} className="block text-sm font-medium">
              {t("age.personName")}
            </label>
            <Input
              id={nameId}
              placeholder={person}
              value={birth.name}
              onChange={(event) =>
                onChange({ ...birth, name: event.target.value })
              }
            />
          </div>
        </>
      )}
      <DateField
        label={t("age.birthDate")}
        value={birth.date}
        error={timeError ? undefined : error}
        currentYear={currentYear}
        onChange={(date) => onChange({ ...birth, date })}
      />
      <TimeField
        label={t("age.birthTime")}
        value={birth.time}
        hint={t("age.birthHint")}
        error={timeError}
        onChange={(time) => onChange({ ...birth, time })}
      />
    </fieldset>
  )
}

export function TargetInput({
  value,
  error,
  currentYear,
  onChange,
  onUseNow,
}: {
  value: string
  error?: DateError
  currentYear: number
  onChange: (value: string) => void
  onUseNow: () => void
}) {
  const { t } = useTranslations()
  const [date, time = ""] = value.split("T")
  const timeError = error === "invalidTime" ? error : undefined
  return (
    <div className="min-w-0 space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <DateField
          label={t("age.calculateOn")}
          value={date}
          error={timeError ? undefined : error}
          currentYear={currentYear}
          onChange={(next) => onChange(`${next}T${time || "00:00"}`)}
        />
        <TimeField
          label={t("age.calculationTime")}
          value={time}
          error={timeError}
          required
          onChange={(next) => onChange(`${date}T${next}`)}
        />
      </div>
      <Button type="button" variant="outline" onClick={onUseNow}>
        {t("age.useNow")}
      </Button>
    </div>
  )
}

"use client"

import { useId, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"

type InputCardProps = {
  onExample: () => void
  onReset: () => void
  children: ReactNode
}

export function InputCard({ onExample, onReset, children }: InputCardProps) {
  const { t } = useTranslations()
  return (
    <section className="min-w-0 space-y-4 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="flex items-center justify-end gap-1">
        <Button type="button" variant="ghost" size="sm" onClick={onExample}>
          {t("calc.example")}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onReset}>
          {t("calc.reset")}
        </Button>
      </div>
      {children}
    </section>
  )
}

type NumberFieldProps = {
  label: string
  value: string
  onValueChange: (value: string) => void
  unit?: string
  error?: string
  hint?: string
  placeholder?: string
  inputMode?: "decimal" | "text"
}

/** Large rounded input with the label above and a small unit chip beside it. */
export function NumberField({
  label,
  value,
  onValueChange,
  unit,
  error,
  hint,
  placeholder,
  inputMode = "decimal",
}: NumberFieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="flex min-w-0 items-center gap-2">
        <Input
          id={id}
          value={value}
          inputMode={inputMode}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          onChange={(event) => onValueChange(event.currentTarget.value)}
          className="h-12 min-w-0 rounded-xl text-base"
        />
        {unit ? (
          <span
            aria-hidden
            className="inline-flex h-9 shrink-0 items-center rounded-full border border-border bg-muted px-3 text-sm font-medium text-muted-foreground"
          >
            {unit}
          </span>
        ) : null}
      </div>
      {error ? (
        <p id={messageId} className="text-sm text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}


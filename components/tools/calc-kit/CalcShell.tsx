"use client"

import Link from "next/link"
import { ArrowLeft, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { useTranslations } from "@/contexts/PreferencesContext"
import { cn } from "@/lib/utils"

export type SegmentOption<T extends string> = {
  id: T
  label: string
  icon?: LucideIcon
}

type SegmentedControlProps<T extends string> = {
  label: string
  value: T
  options: readonly SegmentOption<T>[]
  size?: "md" | "sm"
  onChange: (value: T) => void
}

/** Pill-style switcher; the active pill uses the primary colour. */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  size = "md",
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-fit max-w-full flex-wrap gap-1 rounded-full border border-border bg-muted p-1"
    >
      {options.map((option) => {
        const Icon = option.icon
        const active = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            title={option.label}
            onClick={() => onChange(option.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-full font-medium transition-colors outline-none",
              "focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
              size === "md"
                ? "px-3.5 py-1.5 text-sm"
                : "px-3 py-1 text-xs",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {Icon ? <Icon className="size-3.5" aria-hidden /> : null}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

type CalcShellProps<T extends string> = {
  icon: LucideIcon
  title: string
  description: string
  modeLabel?: string
  mode?: T
  modes?: readonly SegmentOption<T>[]
  onModeChange?: (mode: T) => void
  input: ReactNode
  result: ReactNode
}

export function CalcShell<T extends string>({
  icon: Icon,
  title,
  description,
  modeLabel,
  mode,
  modes,
  onModeChange,
  input,
  result,
}: CalcShellProps<T>) {
  const { t } = useTranslations()
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Link
          href="/tools"
          className="inline-flex w-fit items-center gap-1.5 rounded text-sm font-medium text-muted-foreground hover:text-brand focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("common.backToDashboard")}
        </Link>
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"
          >
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
      </header>

      {modes && mode !== undefined && onModeChange ? (
        <SegmentedControl
          label={modeLabel ?? title}
          value={mode}
          options={modes}
          onChange={onModeChange}
        />
      ) : null}

      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-2">
        <div className="min-w-0">{input}</div>
        <div className="min-w-0 lg:sticky lg:top-4">{result}</div>
      </div>
    </div>
  )
}

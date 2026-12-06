import { useId, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import type { careerGuideEn } from "@/data/career-guide/translations"

type Key = keyof typeof careerGuideEn extends `careerGuide.${infer Label}`
  ? Label
  : never

export function useCareerText() {
  const { t, language } = useTranslations()
  const label = (key: Key) => t(`careerGuide.${key}`)
  const number = (value: number) => localizeNumber(value, language)
  const time = (minutes: number) =>
    [
      minutes >= 60
        ? `${number(Math.floor(minutes / 60))} ${label("hours")}`
        : "",
      minutes % 60 ? `${number(minutes % 60)} ${label("minutes")}` : "",
    ]
      .filter(Boolean)
      .join(" ")
  return { label, language, number, time }
}

export const panel =
  "space-y-5 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6"
export const action = "min-h-11 h-auto whitespace-normal px-4 py-2 text-center"
export const selectClass =
  "min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary"

export function ProgressBar({
  title,
  count,
  total,
  percent,
}: {
  title: string
  count: number
  total: number
  percent: number
}) {
  const { number } = useCareerText()
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
        <span className="font-medium">{title}</span>
        <span className="text-muted-foreground tabular-nums">
          {number(count)} / {number(total)} · {number(percent)}%
        </span>
      </div>
      <progress
        aria-label={title}
        max={Math.max(total, 1)}
        value={count}
        className="block h-2 w-full appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
      />
    </div>
  )
}

export function Choice({
  name,
  checked,
  onChange,
  children,
  multiple = false,
}: {
  name: string
  checked: boolean
  onChange: () => void
  children: ReactNode
  multiple?: boolean
}) {
  return (
    <label className="flex min-h-11 min-w-0 cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-background px-3 py-2.5 text-sm has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:outline-2 has-focus-visible:outline-primary">
      <input
        className="mt-0.5 size-4 shrink-0 accent-primary"
        type={multiple ? "checkbox" : "radio"}
        name={name}
        checked={checked}
        onChange={onChange}
      />
      <span className="min-w-0 wrap-break-word">{children}</span>
    </label>
  )
}

export function ProfileRows({
  items,
  edit,
}: {
  items: { title: string; content: string }[]
  edit?: (index: number) => void
}) {
  const { label } = useCareerText()
  return (
    <dl className="grid gap-2">
      {items.map(({ title, content }, index) => (
        <div
          key={title}
          className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background p-3"
        >
          <div className="min-w-0">
            <dt className="font-medium">{title}</dt>
            <dd className="mt-1 text-sm wrap-break-word whitespace-pre-line text-muted-foreground">
              {content}
            </dd>
          </div>
          {edit && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => edit(index)}
              aria-label={`${label("edit")} · ${title}`}
            >
              {label("edit")}
            </Button>
          )}
        </div>
      ))}
    </dl>
  )
}

export function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium">
      {label}
      {children}
    </label>
  )
}

export function useFieldName(prefix: string) {
  return `${prefix}-${useId()}`
}

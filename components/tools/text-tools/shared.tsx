"use client"

import { useState } from "react"
import { Copy, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { usePreferences } from "@/contexts/PreferencesContext"
import { textToolsBn, textToolsEn, type TextToolsKey } from "@/data/text-tools/translations"

export function useTextToolsText() {
  const { language } = usePreferences()
  const dict = language === "bn" ? textToolsBn : textToolsEn
  const t = (key: TextToolsKey) => dict[key]
  const number = (value: number, digits = 0) =>
    new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en-US", {
      maximumFractionDigits: digits,
      minimumFractionDigits: digits,
    }).format(value)
  return { t, language, number }
}

export function TextToolShell({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
      </header>
      {children}
    </div>
  )
}

export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3 sm:p-4">
      <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
      <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums text-foreground sm:text-2xl">{value}</p>
    </div>
  )
}

export function StatGrid({ items }: { items: { label: string; value: string | number }[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
      {items.map((item) => (
        <StatCard key={item.label} label={item.label} value={item.value} />
      ))}
    </div>
  )
}

export function CopyButton({ text, label, copiedLabel }: { text: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      variant="outline"
      className="min-h-10"
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1200)
        } catch {
          // ignore; user can manually copy
        }
      }}
    >
      <Copy aria-hidden className="size-4" />
      {copied ? copiedLabel : label}
    </Button>
  )
}

export function ClearButton({ onClick, label, disabled }: { onClick: () => void; label: string; disabled?: boolean }) {
  return (
    <Button type="button" variant="ghost" className="min-h-10" onClick={onClick} disabled={disabled}>
      <Trash2 aria-hidden className="size-4" />
      {label}
    </Button>
  )
}

export function TextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  readOnly,
  rows = 12,
}: {
  id: string
  label: string
  value: string
  onChange?: (value: string) => void
  placeholder?: string
  readOnly?: boolean
  rows?: number
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <textarea
        id={id}
        value={value}
        readOnly={readOnly}
        rows={rows}
        dir="auto"
        spellCheck={false}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        className="min-h-[14rem] w-full resize-y rounded-xl border border-border bg-background px-3.5 py-3 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 sm:text-base"
      />
    </label>
  )
}

export function ActionRow({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>
}

export function ToolCard({ children }: { children: React.ReactNode }) {
  return <Card className="space-y-4 p-4 sm:p-5">{children}</Card>
}

export function formatDuration(minutes: number, minLabel: string, secLabel: string) {
  if (!Number.isFinite(minutes) || minutes <= 0) return `0 ${secLabel}`
  const totalSeconds = Math.max(1, Math.round(minutes * 60))
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  if (m <= 0) return `${s} ${secLabel}`
  return s > 0 ? `${m} ${minLabel} ${s} ${secLabel}` : `${m} ${minLabel}`
}

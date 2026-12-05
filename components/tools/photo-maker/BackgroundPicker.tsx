"use client"

import { Check } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import {
  backgroundOptions,
  checkerboardStyle,
  SKY_BLUE,
  type BackgroundFill,
} from "@/lib/photo-maker"
import { cn } from "@/lib/utils"

type BackgroundPickerProps = {
  value: BackgroundFill
  disabled?: boolean
  onChange: (value: BackgroundFill) => void
}

function Swatch({ fill }: { fill: BackgroundFill }) {
  if (fill === "transparent") {
    return <span aria-hidden className="size-5 rounded-md border border-border" style={checkerboardStyle} />
  }
  if (fill === "white") {
    return <span aria-hidden className="size-5 rounded-md border border-border bg-white" />
  }
  if (fill === "sky-blue") {
    return (
      <span
        aria-hidden
        className="size-5 rounded-md border border-border"
        style={{ backgroundColor: SKY_BLUE }}
      />
    )
  }
  return (
    <span
      aria-hidden
      className="grid size-5 place-items-center rounded-md border border-border bg-muted text-muted-foreground"
    >
      <Check className="size-3" />
    </span>
  )
}

export function BackgroundPicker({
  value,
  disabled = false,
  onChange,
}: BackgroundPickerProps) {
  const { t, language } = useTranslations()

  return (
    <div role="radiogroup" aria-label={t("photoMaker.backgroundTitle")} className="flex flex-col gap-2.5">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {backgroundOptions.map((option) => {
          const selected = option.id === value
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(option.id)}
              className={cn(
                "flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors",
                "focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60",
                selected
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border bg-background text-foreground hover:border-primary/40"
              )}
            >
              <Swatch fill={option.id} />
              <span className="min-w-0 truncate">{option.label[language]}</span>
            </button>
          )
        })}
      </div>

      {backgroundOptions
        .filter((option) => option.id === value && option.hint)
        .map((option) => (
          <p key={option.id} className="text-xs text-muted-foreground">
            {option.hint?.[language]}
          </p>
        ))}

      <p className="text-xs text-muted-foreground">{t("photoMaker.backgroundNote")}</p>
    </div>
  )
}

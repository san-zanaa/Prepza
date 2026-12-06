import type { ReactNode } from "react"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { productivityExtrasEn } from "@/data/productivity-extras/translations"

type Label =
  keyof typeof productivityExtrasEn extends `productivityExtras.${infer Name}`
    ? Name
    : never

const formats = {
  en: new Intl.NumberFormat("en", { maximumFractionDigits: 1 }),
  bn: new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 1 }),
}

export function useProductivityText() {
  const { t, language } = useTranslations()
  return {
    label: (key: Label) => t(`productivityExtras.${key}`),
    number: (value: number) => formats[language].format(value),
  }
}

export const action =
  "h-auto min-h-11 px-3.5 py-2 text-center whitespace-normal"
export const editorClass =
  "block w-full resize-y rounded-xl border border-border bg-background px-3.5 py-3 text-base leading-relaxed outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15"

export function Metrics({
  items,
  label,
}: {
  items: { label: string; value: ReactNode }[]
  label?: string
}) {
  return (
    <dl aria-label={label} className="grid grid-cols-2 gap-2 sm:gap-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-background p-3 sm:p-4"
        >
          <dt className="text-xs leading-relaxed wrap-break-word text-muted-foreground sm:text-sm">
            {item.label}
          </dt>
          <dd className="order-first text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

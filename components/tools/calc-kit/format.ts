import { localizeNumber } from "@/data/translations"
import type { Language } from "@/types"

/** Display only: renders ASCII digits in the active interface language. */
export function localizeDecimal(text: string, language: Language): string {
  if (language !== "bn") return text
  return text.replace(/\d/g, (digit) => localizeNumber(Number(digit), language))
}

/** Rounds a plain number for animated display: at most 10 places, no trailing zeros. */
export function formatRounded(value: number, places = 10): string {
  if (!Number.isFinite(value)) return ""
  const fixed = value.toFixed(Math.min(10, Math.max(0, places)))
  if (fixed.includes("e")) return String(value)
  return places > 0 ? fixed.replace(/\.?0+$/, "") : fixed
}

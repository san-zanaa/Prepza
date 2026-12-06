import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { CalculatorError } from "@/lib/scientific-calculator"
import { conversions, scientificConstants } from "@/lib/scientific-reference"
import { cn } from "@/lib/utils"

import { localizeCalculation } from "./CalculatorDisplay"

export type Feature = "constants" | "conversions" | "random"

const entries = {
  constants: scientificConstants.map(([symbol, name, value, unit], index) => ({
    index,
    name: symbol,
    detail: `${name} · ${value} ${unit}`,
  })),
  conversions: conversions.map(({ from, to }, index) => ({
    index,
    name: `${from} → ${to}`,
    detail: "",
  })),
}

export function CalculatorFeatureMenu({
  feature,
  onSelect,
  onClose,
}: {
  feature: Feature
  onSelect: (index: number) => void
  onClose: () => void
}) {
  const { t, language } = useTranslations()
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const search = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const id = useId()
  const random = feature === "random"
  const options = random
    ? [
        { index: 0, name: "Ran#", detail: t("device.randomDecimal") },
        { index: 1, name: "RanInt", detail: t("device.randomInteger") },
      ]
    : entries[feature].filter(({ index, name, detail }) => {
        const number = String(index + 1).padStart(2, "0")
        const term = query.trim().toLowerCase()
        return /^d+$/.test(term)
          ? number.startsWith(term) || String(index + 1) === term
          : `${name} ${detail}`.toLowerCase().includes(term)
      })

  useEffect(() => {
    search.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const container = list.current
    const item = container?.children[active] as HTMLElement | undefined
    if (!container || !item) return
    const bounds = container.getBoundingClientRect()
    const selected = item.getBoundingClientRect()
    if (selected.top < bounds.top)
      container.scrollBy(0, selected.top - bounds.top)
    if (selected.bottom > bounds.bottom)
      container.scrollBy(0, selected.bottom - bounds.bottom)
  }, [active])

  function navigate(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault()
      onClose()
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const delta = event.key === "ArrowDown" ? 1 : -1
      setActive((current) =>
        Math.max(0, Math.min(options.length - 1, current + delta))
      )
    } else if (event.key === "Enter" && event.target === search.current) {
      event.preventDefault()
      const entry = options[active]
      if (entry) onSelect(entry.index)
    } else if (random && /^[12]$/.test(event.key)) {
      event.preventDefault()
      onSelect(Number(event.key) - 1)
    }
  }

  return (
    <div
      data-device-menu
      className="space-y-1.5 py-1 text-xs"
      onKeyDown={navigate}
    >
      <div className="flex items-center justify-between gap-2 border-b border-current/30 pb-1">
        <strong>{t(`device.${feature}`)}</strong>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="text-current hover:bg-black/10"
          onClick={onClose}
        >
          {t("device.closeMenu")}
        </Button>
      </div>
      <Input
        ref={search}
        type={random ? "text" : "search"}
        inputMode={random ? "none" : "search"}
        role="combobox"
        aria-expanded={true}
        aria-controls={`${id}-options`}
        aria-activedescendant={
          options[active] ? `${id}-${options[active].index}` : undefined
        }
        aria-label={t("device.findOption")}
        placeholder={t("device.findOption")}
        value={query}
        readOnly={random}
        onChange={(event) => {
          setQuery(
            event.currentTarget.value.replace(/[০-৯]/g, (digit) =>
              String(digit.charCodeAt(0) - 0x09e6)
            )
          )
          setActive(0)
        }}
        className={cn(
          "h-8 border-current/40 bg-transparent text-current focus-visible:ring-current",
          random && "sr-only"
        )}
      />
      <ul
        ref={list}
        id={`${id}-options`}
        role="listbox"
        aria-label={t(`device.${feature}`)}
        className="max-h-[min(9rem,23dvh)] overflow-y-auto"
      >
        {options.map(({ index, name, detail }, position) => (
          <li
            key={index}
            id={`${id}-${index}`}
            role="option"
            aria-selected={active === position}
          >
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className={cn(
                "h-auto w-full justify-start gap-2 px-1.5 py-1.5 text-left whitespace-normal text-current hover:bg-black/10 focus-visible:ring-current",
                active === position && "bg-black/15"
              )}
              onClick={() => onSelect(index)}
            >
              <span aria-hidden className="font-mono tabular-nums">
                {localizeCalculation(
                  String(index + 1).padStart(2, "0"),
                  language
                )}
              </span>
              <span className="min-w-0 break-words">
                <strong>{localizeCalculation(name, language)}</strong>
                {detail && <> · {localizeCalculation(detail, language)}</>}
              </span>
            </Button>
          </li>
        ))}
      </ul>
      {!options.length && <p role="status">{t("device.noOptions")}</p>}
    </div>
  )
}

export function CalculatorValuePrompt({
  variable,
  start,
  text,
  error,
  onText,
  onConfirm,
  onClose,
}: {
  variable: string
  start: boolean
  text: string
  error?: CalculatorError
  onText: (text: string) => void
  onConfirm: () => void
  onClose: () => void
}) {
  const { t, language } = useTranslations()
  const input = useRef<HTMLInputElement>(null)
  const id = useId()

  useEffect(() => {
    input.current?.focus({ preventScroll: true })
    input.current?.select()
  }, [variable, start])

  return (
    <form
      data-device-menu
      className="space-y-1.5 py-1 text-xs"
      onSubmit={(event) => {
        event.preventDefault()
        onConfirm()
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" || event.key === "=") {
          event.preventDefault()
          if (event.key === "Escape") onClose()
          else onConfirm()
        }
      }}
    >
      <div role="status" className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="font-semibold">
          {variable}?
        </label>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={onClose}
          className="text-current hover:bg-black/10"
        >
          {t("device.cancelPrompt")}
        </Button>
      </div>
      <div className="flex items-center gap-1">
        <Input
          ref={input}
          id={id}
          inputMode="decimal"
          dir="ltr"
          aria-label={
            start
              ? t("device.initialX")
              : t("device.variableValue").replace("{variable}", variable)
          }
          aria-invalid={Boolean(error)}
          value={localizeCalculation(text, language)}
          onChange={(event) => onText(event.currentTarget.value)}
          className="h-8 min-w-0 border-current/40 bg-transparent text-current focus-visible:ring-current"
        />
        <Button
          type="submit"
          variant="outline"
          size="xs"
          className="border-current/40 bg-transparent text-current hover:bg-black/10"
        >
          {t("device.confirm")}
        </Button>
      </div>
      {error && (
        <p role="status">
          {t(error === "syntax" ? "device.syntaxError" : "device.mathError")}
        </p>
      )}
    </form>
  )
}

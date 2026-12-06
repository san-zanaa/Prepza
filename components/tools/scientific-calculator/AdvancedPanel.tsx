import { useEffect, useRef, type KeyboardEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { cn } from "@/lib/utils"

import { localizeCalculation } from "./CalculatorDisplay"

export type Choice = { label: string; select: () => void }
export type Panel =
  | { kind: "menu"; title: string; choices: Choice[] }
  | {
      kind: "prompt"
      title: string
      text: string
      fresh: boolean
      confirm: (value: string) => void
      optional?: boolean
    }
  | {
      kind: "grid"
      title: string
      columns: string[]
      cells: string[][]
      selected: number
      fresh: boolean
      target: "stat" | "matrix" | "vector" | "eqn"
      id?: string
      dimensions?: number
    }
  | {
      kind: "results"
      title: string
      columns?: string[]
      rows: string[][]
      edit?: () => void
    }

export function AdvancedPanel({
  panel,
  onArrow,
  onCell,
  onText,
  onEnter,
  onClose,
  onCalculate,
}: {
  panel: Panel
  onArrow: (row: number, col: number) => void
  onCell: (index: number) => void
  onText: (text: string) => void
  onEnter: () => void
  onClose: () => void
  onCalculate: () => void
}) {
  const { t, language } = useTranslations()
  const root = useRef<HTMLDivElement>(null)
  const prompt = useRef<HTMLInputElement>(null)
  const selected = panel.kind === "grid" ? panel.selected : -1
  const label = panel.title

  useEffect(() => {
    if (panel.kind === "prompt") {
      prompt.current?.focus({ preventScroll: true })
      prompt.current?.select()
    }
  }, [label, panel.kind])

  useEffect(() => {
    if (selected >= 0) {
      const cell = root.current?.querySelector<HTMLInputElement>(
        `[data-edit-cell="${selected}"]`
      )
      cell?.focus({ preventScroll: true })
      cell?.select()
      const scroller = cell?.closest("[data-grid-scroll]")
      if (cell && scroller) {
        const frame = scroller.getBoundingClientRect()
        const box = cell.getBoundingClientRect()
        if (box.bottom > frame.bottom)
          scroller.scrollBy(0, box.bottom - frame.bottom + 4)
        if (box.top < frame.top) scroller.scrollBy(0, box.top - frame.top - 4)
      }
    }
  }, [selected, label])

  function keyboard(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault()
      onClose()
    } else if (
      panel.kind === "grid" &&
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)
    ) {
      event.preventDefault()
      onArrow(
        event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0,
        event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0
      )
    } else if (
      (panel.kind === "grid" || panel.kind === "prompt") &&
      (event.key === "Enter" || event.key === "=") &&
      event.target instanceof HTMLInputElement
    ) {
      event.preventDefault()
      onEnter()
    } else if (panel.kind === "menu" && /^[1-9]$/.test(event.key)) {
      const choice = panel.choices[Number(event.key) - 1]
      if (choice) {
        event.preventDefault()
        choice.select()
      }
    } else if (panel.kind === "grid" && event.key === "Delete") {
      event.preventDefault()
      onText("")
    }
  }

  return (
    <div
      ref={root}
      data-device-menu
      className="space-y-1.5 py-1 text-xs"
      onKeyDown={keyboard}
    >
      <div className="flex items-center justify-between gap-1 border-b border-current/30 pb-1">
        <strong>{label}</strong>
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
      {panel.kind === "menu" && (
        <div className="grid max-h-32 grid-cols-2 gap-1 overflow-y-auto">
          {panel.choices.map(({ label, select }, index) => (
            <Button
              key={label}
              type="button"
              variant="ghost"
              size="xs"
              className="h-auto min-h-7 justify-start whitespace-normal text-current hover:bg-black/10"
              onClick={select}
            >
              {localizeNumber(index + 1, language)}{" "}
              {localizeCalculation(label, language)}
            </Button>
          ))}
        </div>
      )}
      {panel.kind === "prompt" && (
        <div className="flex items-center gap-1">
          <Input
            ref={prompt}
            aria-label={label}
            value={localizeCalculation(panel.text, language)}
            className="h-8 min-w-0 border-current/40 bg-transparent text-current"
            onChange={(event) => onText(event.currentTarget.value)}
          />
          <Button
            type="button"
            size="xs"
            variant="outline"
            className="bg-transparent"
            onClick={onEnter}
          >
            {t(
              panel.optional && !panel.text ? "device.skip" : "device.confirm"
            )}
          </Button>
        </div>
      )}
      {panel.kind === "grid" && (
        <>
          <div
            data-grid-scroll
            className="max-h-[min(8rem,22dvh)] overflow-auto"
          >
            <table
              className="w-full table-fixed border-separate border-spacing-1"
              aria-label={label}
            >
              <thead>
                <tr>
                  {panel.columns.map((name) => (
                    <th key={name} scope="col">
                      {localizeCalculation(name, language)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {panel.cells.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => {
                      const index = i * panel.columns.length + j
                      return (
                        <td key={j}>
                          <Input
                            type="text"
                            autoComplete="off"
                            inputMode="none"
                            aria-label={t("device.cell")
                              .replace("{row}", localizeNumber(i + 1, language))
                              .replace("{column}", panel.columns[j])}
                            data-edit-cell={index}
                            tabIndex={selected === index ? 0 : -1}
                            value={localizeCalculation(cell, language)}
                            onFocus={() => onCell(index)}
                            onChange={(event) =>
                              onText(event.currentTarget.value)
                            }
                            className={cn(
                              "h-7 min-w-0 border-current/40 bg-transparent px-1 text-current",
                              selected === index && "bg-black/10"
                            )}
                          />
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button
            type="button"
            size="xs"
            variant="outline"
            className="bg-transparent"
            onClick={onCalculate}
          >
            {t(panel.target === "eqn" ? "device.calculate" : "device.gridDone")}
          </Button>
        </>
      )}
      {panel.kind === "results" && (
        <>
          <div
            role="region"
            aria-live="polite"
            aria-label={t("device.output")}
            tabIndex={0}
            className="max-h-[min(8rem,22dvh)] overflow-auto rounded-sm focus-visible:outline-2"
          >
            <table
              aria-label={label}
              className="w-full text-center font-mono tabular-nums"
            >
              {panel.columns && (
                <thead>
                  <tr>
                    {panel.columns.map((name) => (
                      <th
                        key={name}
                        scope="col"
                        className="border-b border-current/30 px-1"
                      >
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {panel.rows.map((row, index) => (
                  <tr key={index}>
                    {row.map((value, column) => (
                      <td key={column} className="px-1 py-0.5 break-all">
                        {localizeCalculation(value, language)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {panel.edit && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              className="bg-transparent"
              onClick={panel.edit}
            >
              {t("device.modeEdit")}
            </Button>
          )}
        </>
      )}
    </div>
  )
}

import { ArrowDownToLine } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { groupDigits, type Calculation } from "@/lib/scientific-calculator"
import { cn } from "@/lib/utils"
import type { MathNode } from "@/lib/scientific-editor"

import { localizeCalculation } from "./CalculatorDisplay"

type HistoryEntry = Calculation & { nodes?: MathNode[] }

export function CalculatorHistory({
  className,
  entries,
  onSelect,
  onInsert,
  onClear,
}: {
  className?: string
  entries: HistoryEntry[]
  onSelect: (entry: HistoryEntry) => void
  onInsert: (result: string) => void
  onClear: () => void
}) {
  const { t, language } = useTranslations()

  return (
    <details
      open
      className={cn(
        "min-w-0 rounded-xl border border-border bg-surface p-4 sm:p-5",
        className
      )}
    >
      <summary className="cursor-pointer rounded font-semibold focus-visible:outline-2 focus-visible:outline-ring">
        {t("calculator.history")}
      </summary>
      <div className="mt-3">
        {entries.length ? (
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={onClear}
              className="mb-2 text-destructive"
            >
              {t("calculator.clearHistory")}
            </Button>
            <ol className="max-h-96 space-y-2 overflow-auto p-1">
              {entries.map((entry, index) => (
                <li key={index} className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onSelect(entry)}
                    className="h-auto min-h-11 min-w-0 flex-1 justify-start py-2 whitespace-normal"
                  >
                    <span dir="ltr" className="text-left break-all">
                      {localizeCalculation(entry.expression, language)} ={" "}
                      <strong>
                        {localizeCalculation(
                          groupDigits(entry.result),
                          language
                        )}
                      </strong>
                    </span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onInsert(entry.result)}
                    aria-label={t("calculator.insertResult")}
                    title={t("calculator.insertResult")}
                  >
                    <ArrowDownToLine aria-hidden />
                  </Button>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {t("calculator.emptyHistory")}
          </p>
        )}
      </div>
    </details>
  )
}

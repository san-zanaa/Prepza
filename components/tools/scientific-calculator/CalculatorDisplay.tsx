import type { Mode } from "@/lib/scientific-modes"
import { scientificConstants } from "@/lib/scientific-reference"
import { Copy, Undo2 } from "lucide-react"
import {
  useLayoutEffect,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import type { AngleMode, CalculatorError } from "@/lib/scientific-calculator"
import {
  sameCaret,
  type Caret,
  type MathEditor,
  type MathNode,
} from "@/lib/scientific-editor"
import type { ExactDisplay } from "@/lib/scientific-exact"
import { cn } from "@/lib/utils"
import type { Language } from "@/types"

import type { Modifier } from "./CalculatorKeypad"

export function localizeCalculation(value: string, language: Language): string {
  return value.replace(/[0-9]/g, (digit) =>
    localizeNumber(Number(digit), language)
  )
}

function Fraction({ top, bottom }: { top: ReactNode; bottom: ReactNode }) {
  return (
    <span className="inline-grid grid-rows-2 text-center align-middle leading-tight">
      <span className="min-w-0 border-b border-current px-0.5">{top}</span>
      <span className="min-w-0 px-0.5">{bottom}</span>
    </span>
  )
}

function Radical({ index, body }: { index?: ReactNode; body: ReactNode }) {
  return (
    <span className="inline-flex items-baseline">
      {index && <sup className="text-[0.65em]">{index}</sup>}
      <span aria-hidden className="leading-none">
        √
      </span>
      <span className="border-t border-current pr-0.5">{body}</span>
    </span>
  )
}

function MathSlot({
  nodes,
  path,
  current,
  onCaret,
  language,
  math,
}: {
  nodes: MathNode[]
  path: number[]
  current: Caret
  onCaret: (caret: Caret) => void
  language: Language
  math: boolean
}) {
  function choose(event: PointerEvent<HTMLElement>, index: number) {
    event.stopPropagation()
    onCaret({ path, index })
  }

  function marker(index: number) {
    const active = sameCaret(current, { path, index })
    return (
      <span
        data-caret={active || undefined}
        aria-hidden
        onPointerDown={(event) => choose(event, index)}
        className={cn(
          "inline-block h-[1em] w-[2px] self-center",
          active && "bg-current"
        )}
      />
    )
  }

  return (
    <span className="inline-flex min-w-1 items-center align-middle">
      {marker(0)}
      {!nodes.length && path.length > 0 && (
        <span
          data-empty-slot
          onPointerDown={(event) => choose(event, 0)}
          className="inline-block size-[0.82em] border border-dashed border-current opacity-65"
        />
      )}
      {nodes.map((node, index) => {
        if (typeof node === "string") {
          return (
            <span key={index} className="inline-flex items-center">
              <span
                data-math-token={node}
                onPointerDown={(event) => {
                  const bounds = event.currentTarget.getBoundingClientRect()
                  choose(
                    event,
                    index +
                      Number(event.clientX > bounds.left + bounds.width / 2)
                  )
                }}
              >
                {localizeCalculation(node, language)}
              </span>
              {marker(index + 1)}
            </span>
          )
        }
        const slots = node.slots.map((slot, slotIndex) => (
          <MathSlot
            key={slotIndex}
            nodes={slot}
            path={[...path, index, slotIndex]}
            current={current}
            onCaret={onCaret}
            language={language}
            math={math}
          />
        ))
        let template: ReactNode
        if (node.template === "integral") {
          template = math ? (
            <>
              <span className="text-[1.65em] leading-none">{"\u222b"}</span>
              <span className="inline-grid gap-0.5 text-[0.62em] leading-none">
                {slots[1]}
                {slots[0]}
              </span>
              {slots[2]} dx
            </>
          ) : (
            <>
              {"\u222b"}({slots[0]},{slots[1]},{slots[2]}) dx
            </>
          )
        } else if (node.template === "derivative") {
          template = (
            <>
              d/dx({slots[0]})
              <sub className="self-end text-[0.68em]">|x={slots[1]}</sub>
            </>
          )
        } else if (node.template === "sigma") {
          template = (
            <>
              {"\u03a3"}({slots[0]}, X={slots[1]}, {slots[2]})
            </>
          )
        } else if (node.template === "randomInteger") {
          template = (
            <>
              RanInt({slots[0]}, {slots[1]})
            </>
          )
        } else if (node.template === "constant") {
          const constant = scientificConstants[node.constantIndex ?? -1]
          template = constant && (
            <span title={`${constant[1]} = ${constant[2]} ${constant[3]}`}>
              {localizeCalculation(constant[0], language)}
            </span>
          )
        } else if (!math) {
          const [first, second, third] = slots
          switch (node.template) {
            case "fraction":
              template = (
                <>
                  ({first})/({second})
                </>
              )
              break
            case "mixed":
              template = (
                <>
                  {first} ({second})/({third})
                </>
              )
              break
            case "root":
              template = (
                <>
                  {"\u221a"}({first})
                </>
              )
              break
            case "cubeRoot":
              template = (
                <>
                  {"\u221b"}({first})
                </>
              )
              break
            case "nthRoot":
              template = (
                <>
                  nthRoot({first},{second})
                </>
              )
              break
            case "power":
              template = (
                <>
                  {first}^({second})
                </>
              )
              break
            case "logBase":
              template = (
                <>
                  logBase({first},{second})
                </>
              )
              break
            case "reciprocal":
              template = <>1/({first})</>
              break
          }
        } else
          switch (node.template) {
            case "fraction":
              template = <Fraction top={slots[0]} bottom={slots[1]} />
              break
            case "mixed":
              template = (
                <>
                  {slots[0]}
                  <Fraction top={slots[1]} bottom={slots[2]} />
                </>
              )
              break
            case "root":
              template = <Radical body={slots[0]} />
              break
            case "cubeRoot":
              template = (
                <Radical
                  index={localizeCalculation("3", language)}
                  body={slots[0]}
                />
              )
              break
            case "nthRoot":
              template = <Radical index={slots[0]} body={slots[1]} />
              break
            case "power":
              template = (
                <>
                  {slots[0]}
                  <sup className="self-start text-[0.7em]">{slots[1]}</sup>
                </>
              )
              break
            case "logBase":
              template = (
                <>
                  log<sub className="self-end text-[0.7em]">{slots[0]}</sub>(
                  {slots[1]})
                </>
              )
              break
            case "reciprocal":
              template = (
                <Fraction
                  top={localizeCalculation("1", language)}
                  bottom={slots[0]}
                />
              )
              break
          }
        return (
          <span
            key={index}
            data-math-template={node.template}
            onPointerDown={(event) => choose(event, index + 1)}
            className="inline-flex items-center"
          >
            {template}
            {marker(index + 1)}
          </span>
        )
      })}
    </span>
  )
}

export type ScreenResult = {
  text: string
  exact?: ExactDisplay
  coordinate?: string
  unit?: string
  prefix?: string
}

function naturalResult(result: ScreenResult, language: Language) {
  const localized = (text: string) => localizeCalculation(text, language)
  function symbol(text: string) {
    const match = /^(.*)√(\d+)$/.exec(text)
    return match ? (
      <>
        {localized(match[1])}
        <Radical body={localized(match[2])} />
      </>
    ) : (
      localized(text)
    )
  }
  if (result.exact) {
    const { whole, numerator, denominator } = result.exact
    return denominator ? (
      <>
        {whole && localized(whole)}
        <Fraction top={symbol(numerator)} bottom={localized(denominator)} />
      </>
    ) : (
      symbol(numerator)
    )
  }
  const exponent = /^(.+?)(?:e|×10\^?)([+-]?\d+)$/.exec(result.text)
  if (exponent) {
    return (
      <>
        {localized(exponent[1])}×{localized("10")}
        <sup>{localized(exponent[2].replace(/^\+/, ""))}</sup>
      </>
    )
  }
  return localized(result.text)
}

export function CalculatorDisplay({
  editor,
  expression,
  onCaret,
  focus,
  result,
  error,
  angle,
  mode,
  memory,
  modifier,
  operation,
  message,
  math,
  overwrite,
  replay,
  onReplay,
  copyStatus,
  onCopy,
  menu,
}: {
  editor: MathEditor
  expression: string
  onCaret: (caret: Caret) => void
  focus: RefObject<HTMLDivElement | null>
  result: ScreenResult | null
  error: CalculatorError | null
  angle: AngleMode
  mode: Mode
  memory: boolean
  modifier: Modifier
  operation: "STO" | "RCL" | null
  message?: string
  math: boolean
  overwrite: boolean
  replay: boolean
  onReplay: () => void
  copyStatus: "copied" | "copyFailed" | null
  onCopy: () => void
  menu?: ReactNode
}) {
  const { t, language } = useTranslations()

  useLayoutEffect(() => {
    const scroll = focus.current
    const caret = scroll?.querySelector("[data-caret]")
    if (!scroll || !caret) return

    const frame = scroll.getBoundingClientRect()
    const marker = caret.getBoundingClientRect()
    const left =
      marker.right > frame.right
        ? marker.right - frame.right + 8
        : marker.left < frame.left
          ? marker.left - frame.left - 8
          : 0
    const top =
      marker.bottom > frame.bottom
        ? marker.bottom - frame.bottom + 4
        : marker.top < frame.top
          ? marker.top - frame.top - 4
          : 0
    if (left || top) scroll.scrollBy({ left, top })
  }, [editor, focus, math, menu])

  return (
    <div
      data-calculator-display
      className="rounded-xl border border-black/40 bg-[#dce5d4] px-2.5 py-1.5 text-[#192620] shadow-[inset_0_2px_6px_#0003] dark:bg-[#c4d4c1] [.high-contrast_&]:border-black [.high-contrast_&]:bg-white [.high-contrast_&]:text-black"
    >
      <div className="flex min-h-5 items-center gap-1.5 font-mono text-[0.63rem] leading-none font-semibold">
        <span
          data-indicator="S"
          className={cn(!(modifier === "shift") && "invisible")}
          aria-label={t("device.shift")}
        >
          S
        </span>
        <span
          data-indicator="A"
          className={cn(!(modifier === "alpha") && "invisible")}
          aria-label={t("device.alpha")}
        >
          A
        </span>
        <span
          data-indicator="M"
          className={cn(!memory && "invisible")}
          aria-label={t("calculator.memoryStored")}
        >
          M
        </span>
        <span className="min-w-[3ch]">{operation}</span>
        <span aria-label={t(`device.${angle}`)}>{angle[0]}</span>
        {math && <span>Math</span>}
        <span data-active-mode aria-live="polite">
          {mode}
        </span>
        {overwrite && <span aria-label={t("device.overwrite")}>INS</span>}
        <div className="ml-auto flex items-center gap-1">
          {replay && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={onReplay}
              aria-label={t("device.replay")}
              title={t("device.replay")}
              className="size-6 text-current hover:bg-black/10 focus-visible:ring-current"
            >
              <Undo2 aria-hidden />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onCopy}
            disabled={!result || Boolean(error) || Boolean(message)}
            aria-label={t("calculator.copy")}
            title={t("calculator.copy")}
            className="size-6 text-current hover:bg-black/10 focus-visible:ring-current"
          >
            <Copy aria-hidden />
          </Button>
        </div>
      </div>
      {menu ?? (
        <>
          <div
            ref={focus}
            role="textbox"
            tabIndex={0}
            aria-label={t("calculator.expression")}
            aria-invalid={Boolean(error)}
            dir="ltr"
            data-expression={expression}
            onPointerDown={() =>
              onCaret({ path: [], index: editor.nodes.length })
            }
            className="max-h-24 min-h-7 cursor-text overflow-auto rounded-sm px-0.5 py-0.5 font-mono text-base outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            <MathSlot
              nodes={editor.nodes}
              path={[]}
              current={editor.caret}
              onCaret={onCaret}
              language={language}
              math={math}
            />
          </div>
          <div
            aria-live="polite"
            aria-atomic="true"
            className="flex min-h-8 flex-wrap items-baseline justify-end gap-x-2 text-right font-mono"
          >
            {message ? (
              <span className="text-sm font-bold">{message}</span>
            ) : error ? (
              <span className="text-sm font-bold">
                {t(
                  error === "syntax" ? "device.syntaxError" : "device.mathError"
                )}
              </span>
            ) : (
              result && (
                <>
                  {result.coordinate && (
                    <span className="text-xs">
                      {localizeCalculation(result.coordinate, language)}
                    </span>
                  )}
                  <span
                    dir="ltr"
                    className={cn(
                      "max-w-full leading-tight font-semibold break-all tabular-nums",
                      result.text.length > 16 ? "text-lg" : "text-2xl"
                    )}
                  >
                    {result.prefix}
                    {math
                      ? naturalResult(result, language)
                      : localizeCalculation(result.text, language)}
                    {result.unit && (
                      <small className="ps-1 text-xs">{result.unit}</small>
                    )}
                  </span>
                </>
              )
            )}
          </div>
        </>
      )}
      {menu && message && (
        <p role="status" className="text-xs font-bold">
          {message}
        </p>
      )}
      {copyStatus && (
        <span role="status" className="block text-right text-xs">
          {t(`calculator.${copyStatus}`)}
        </span>
      )}
    </div>
  )
}

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import type { TranslationKey } from "@/data/translations"
import { cn } from "@/lib/utils"

import { localizeCalculation } from "./CalculatorDisplay"

export type Modifier = "shift" | "alpha" | null
type Action = {
  action: string
  caption: string
  label?: TranslationKey
}
type DeviceKey = Action & {
  shift?: Action
  alpha?: Action
  tone?: "number" | "clear" | "equals"
}

function action(
  action: string,
  caption: string,
  label?: TranslationKey
): Action {
  return { action, caption, label }
}

const keyRows: DeviceKey[][] = [
  [
    action("shift", "SHIFT", "device.shift"),
    action("alpha", "ALPHA", "device.alpha"),
    {
      ...action("mode", "MODE", "device.mode"),
      shift: action("setup", "SETUP", "device.setup"),
    },
  ],
  [
    {
      ...action("calc", "CALC", "device.calc"),
      shift: action("solve", "SOLVE", "device.solve"),
      alpha: action("equation", "="),
    },
    {
      ...action("integral", "∫", "device.integral"),
      shift: action("derivative", "d/dx", "device.derivative"),
    },
    {
      ...action("reciprocal", "x⁻¹", "calculator.reciprocal"),
      shift: action("!", "x!", "calculator.factorial"),
    },
    {
      ...action("logBase", "logₐ", "device.logBase"),
      shift: action("sigma", "Σ", "device.sigma"),
    },
  ],
  [
    {
      ...action("fraction", "▫/▫", "device.fraction"),
      shift: action("mixed", "a b/c", "device.mixed"),
    },
    {
      ...action("root", "√▫", "calculator.sqrt"),
      shift: action("cubeRoot", "∛▫", "calculator.cbrt"),
    },
    {
      ...action("square", "x²", "calculator.square"),
      shift: action("cube", "x³", "device.cube"),
    },
    {
      ...action("power", "xʸ", "calculator.power"),
      shift: action("nthRoot", "ʸ√▫", "device.nthRoot"),
    },
    {
      ...action("log", "log", "calculator.log"),
      shift: action("tenPower", "10ˣ", "calculator.tenPower"),
    },
    {
      ...action("ln", "ln", "calculator.ln"),
      shift: action("exp", "eˣ", "calculator.exp"),
    },
  ],
  [
    {
      ...action("negative", "(−)", "calculator.sign"),
      shift: action("angleSign", "∠", "device.angleSign"),
      alpha: action("A", "A"),
    },
    { ...action("dms", "°′″", "device.dms"), alpha: action("B", "B") },
    {
      ...action("hyp", "hyp", "calculator.hyperbolic"),
      shift: action("abs", "Abs", "calculator.abs"),
      alpha: action("C", "C"),
    },
    {
      ...action("sin", "sin", "calculator.sin"),
      shift: action("asin", "sin⁻¹", "calculator.asin"),
      alpha: action("D", "D"),
    },
    {
      ...action("cos", "cos", "calculator.cos"),
      shift: action("acos", "cos⁻¹", "calculator.acos"),
      alpha: action("E", "E"),
    },
    {
      ...action("tan", "tan", "calculator.tan"),
      shift: action("atan", "tan⁻¹", "calculator.atan"),
      alpha: action("F", "F"),
    },
  ],
  [
    {
      ...action("recall", "RCL", "device.recall"),
      shift: action("store", "STO", "device.store"),
    },
    {
      ...action("engineering", "ENG", "device.engineering"),
      alpha: action("imaginary", "i", "device.imaginary"),
    },
    {
      ...action("(", "(", "calculator.open"),
      shift: action("%", "%", "calculator.percent"),
    },
    {
      ...action(")", ")", "calculator.close"),
      shift: action(",", ",", "device.comma"),
      alpha: action("X", "X"),
    },
    {
      ...action("format", "S⇔D", "device.toggleExact"),
      alpha: action("Y", "Y"),
    },
    {
      ...action("M+", "M+", "calculator.memoryAdd"),
      shift: action("M-", "M−", "calculator.memorySubtract"),
      alpha: action("M", "M"),
    },
  ],
  [
    {
      ...action("7", "7"),
      shift: action("constants", "CONST", "device.constants"),
      tone: "number",
    },
    {
      ...action("8", "8"),
      shift: action("conversions", "CONV", "device.conversions"),
      tone: "number",
    },
    {
      ...action("9", "9"),
      shift: action("reset", "CLR", "device.reset"),
      tone: "number",
    },
    {
      ...action("backspace", "DEL", "calculator.backspace"),
      shift: action("overwrite", "INS", "device.overwrite"),
      tone: "clear",
    },
    { ...action("clear", "AC", "calculator.clear"), tone: "clear" },
  ],
  [
    {
      ...action("4", "4"),
      shift: action("matrix", "MATRIX", "device.matrix"),
      tone: "number",
    },
    {
      ...action("5", "5"),
      shift: action("vector", "VECTOR", "device.vector"),
      tone: "number",
    },
    { ...action("6", "6"), tone: "number" },
    {
      ...action("*", "×", "calculator.multiply"),
      shift: action("nPr", "nPr", "device.permutation"),
    },
    {
      ...action("/", "÷", "calculator.divide"),
      shift: action("nCr", "nCr", "device.combination"),
    },
  ],
  [
    {
      ...action("1", "1"),
      shift: action("stat", "STAT", "device.stat"),
      tone: "number",
    },
    {
      ...action("2", "2"),
      shift: action("cmplx", "CMPLX", "device.cmplx"),
      tone: "number",
    },
    {
      ...action("3", "3"),
      shift: action("base", "BASE", "device.base"),
      tone: "number",
    },
    {
      ...action("+", "+", "calculator.add"),
      shift: action("Pol", "Pol", "device.polar"),
    },
    {
      ...action("-", "−", "calculator.subtract"),
      shift: action("Rec", "Rec", "device.rectangular"),
    },
  ],
  [
    {
      ...action("0", "0"),
      shift: action("Rnd", "Rnd", "device.round"),
      tone: "number",
    },
    {
      ...action(".", ".", "calculator.decimal"),
      shift: action("random", "Ran# / RanInt", "device.random"),
      tone: "number",
    },
    {
      ...action("exponent", "×10ˣ", "calculator.exponent"),
      shift: action("π", "π", "calculator.pi"),
      alpha: action("e", "e", "calculator.e"),
    },
    {
      ...action("Ans", "Ans", "calculator.ans"),
      shift: action("convertAngle", "DRG▶", "device.convertAngle"),
    },
    { ...action("=", "=", "calculator.equals"), tone: "equals" },
  ],
]

const baseShortcuts: Partial<Record<string, string>> = {
  square: "DEC",
  root: "HEX",
  log: "BIN",
  ln: "OCT",
}
const hexShortcuts: Partial<Record<string, string>> = {
  negative: "A",
  dms: "B",
  hyp: "C",
  sin: "D",
  cos: "E",
  tan: "F",
}

export function CalculatorKeypad({
  modifier,
  hyp,
  pressed,
  baseMode,
  onPress,
}: {
  modifier: Modifier
  hyp: boolean
  pressed: string | null
  baseMode: boolean
  onPress: (action: string, keyId: string) => void
}) {
  const { t, language } = useTranslations()
  const name = (value: Action) =>
    value.label ? t(value.label) : localizeCalculation(value.caption, language)

  return (
    <div role="group" aria-label={t("calculator.keypad")} className="space-y-1">
      {keyRows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          data-key-row={rowIndex}
          className="grid gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))`,
          }}
        >
          {row.map((key) => {
            const id = key.action
            const baseLabel = baseMode ? baseShortcuts[id] : undefined
            const hex = baseMode ? hexShortcuts[id] : undefined
            const selected =
              (modifier === "shift"
                ? key.shift
                : modifier === "alpha"
                  ? key.alpha
                  : undefined) ??
              (baseLabel
                ? action("base:" + baseLabel, baseLabel)
                : hex
                  ? action(hex, hex)
                  : key)
            const active =
              key.action === "shift" || key.action === "alpha"
                ? modifier === key.action
                : key.action === "hyp"
                  ? hyp
                  : undefined
            const caption =
              key.shift || key.alpha || baseLabel || hex ? (
                <span
                  aria-hidden
                  className="flex h-3 min-w-0 items-center justify-center gap-0.5 font-mono text-[clamp(7px,2.25vw,10px)] leading-none whitespace-nowrap"
                >
                  {baseLabel && (
                    <span className="text-blue-300">{baseLabel}</span>
                  )}
                  {key.shift && (
                    <span
                      className={cn(
                        "text-[var(--device-shift)]",
                        modifier === "shift" && "font-bold"
                      )}
                    >
                      {localizeCalculation(key.shift.caption, language)}
                    </span>
                  )}
                  {key.alpha && (
                    <span
                      className={cn(
                        "text-[var(--device-alpha)]",
                        modifier === "alpha" && "font-bold"
                      )}
                    >
                      {localizeCalculation(key.alpha.caption, language)}
                    </span>
                  )}
                </span>
              ) : (
                <span aria-hidden className="block h-3" />
              )
            const accessibleName = [
              name(key),
              key.shift && `${t("device.shift")}: ${name(key.shift)}`,
              key.alpha && `${t("device.alpha")}: ${name(key.alpha)}`,
              baseLabel || hex,
            ]
              .filter(Boolean)
              .join(", ")
            return (
              <div key={id} className="relative min-w-0">
                {caption}
                <Button
                  type="button"
                  aria-label={accessibleName}
                  aria-pressed={active}
                  data-calculator-key={id}
                  data-key-pressed={pressed === id || undefined}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => onPress(selected.action, id)}
                  className={cn(
                    "w-full min-w-0 rounded-[0.45rem] border border-white/20 px-0.5 font-mono text-xs leading-none font-semibold text-white shadow-[0_2px_0_#0008] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-1 focus-visible:ring-offset-black motion-safe:active:scale-95 motion-reduce:transition-none",
                    "h-[clamp(1.75rem,calc((100dvh-25rem)/9),2.6rem)] max-lg:h-9 sm:text-sm",
                    key.tone === "clear"
                      ? "bg-success text-black hover:bg-success/80 [.high-contrast_&]:text-white"
                      : key.tone === "equals"
                        ? "bg-primary text-primary-foreground"
                        : key.tone === "number"
                          ? "bg-zinc-600 hover:bg-zinc-500"
                          : "bg-zinc-800 hover:bg-zinc-700",
                    key.action === "shift" && "text-[var(--device-shift)]",
                    key.action === "alpha" && "text-[var(--device-alpha)]",
                    active && "border-white bg-zinc-600",
                    pressed === id && "brightness-125 motion-safe:scale-95"
                  )}
                >
                  {localizeCalculation(hex ?? key.caption, language)}
                </Button>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

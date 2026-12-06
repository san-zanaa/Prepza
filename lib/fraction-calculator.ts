import { exactBinary, exactNegate, type Exact } from "./scientific-exact"
import {
  bigGcd,
  decimalString,
  exactInteger,
  isZero,
  mixedText,
  parseDecimalField,
  rationalText,
} from "./calc-rational"

export type FractionOperand = {
  sign: 1 | -1
  whole: string
  numerator: string
  denominator: string
}
export type FractionOperation = "add" | "subtract" | "multiply" | "divide"
export type FractionFieldName = "whole" | "numerator" | "denominator"
export type FractionFieldError = "invalid" | "denominatorZero"

export type ParsedFraction =
  | { state: "empty" }
  | { state: "incomplete" }
  | { state: "error"; field: FractionFieldName; error: FractionFieldError }
  | { state: "ok"; value: Exact }

export type FractionOutcome =
  | { state: "empty" }
  | { state: "error"; error: "invalid" | "denominatorZero" | "divideByZero" }
  | {
      state: "ok"
      fraction: string
      mixed: string
      decimal: string
      percent: string | null
      steps: string[]
    }

const operationSymbol: Record<FractionOperation, string> = {
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
}

export function emptyFraction(): FractionOperand {
  return { sign: 1, whole: "", numerator: "", denominator: "" }
}

export function parseFraction(input: FractionOperand): ParsedFraction {
  const whole = parseDecimalField(input.whole)
  const numerator = parseDecimalField(input.numerator)
  const denominator = parseDecimalField(input.denominator)
  if (whole.status === "invalid")
    return { state: "error", field: "whole", error: "invalid" }
  if (numerator.status === "invalid")
    return { state: "error", field: "numerator", error: "invalid" }
  if (denominator.status === "invalid")
    return { state: "error", field: "denominator", error: "invalid" }
  if (
    whole.status === "empty" &&
    numerator.status === "empty" &&
    denominator.status === "empty"
  )
    return { state: "empty" }
  if (numerator.status === "ok" && denominator.status === "empty")
    return { state: "incomplete" }
  if (
    numerator.status === "ok" &&
    denominator.status === "ok" &&
    isZero(denominator.value)
  )
    return { state: "error", field: "denominator", error: "denominatorZero" }
  if (whole.status === "empty" && numerator.status === "empty")
    return { state: "incomplete" }

  const parts: Exact[] = []
  if (whole.status === "ok") parts.push(whole.value)
  if (numerator.status === "ok" && denominator.status === "ok") {
    const part = exactBinary("/", numerator.value, denominator.value)
    if (!part)
      return { state: "error", field: "denominator", error: "denominatorZero" }
    parts.push(part)
  }
  let value = parts[0]
  for (const extra of parts.slice(1)) {
    const sum = exactBinary("+", value, extra)
    if (!sum) return { state: "error", field: "whole", error: "invalid" }
    value = sum
  }
  if (input.sign === -1) {
    const negated = exactNegate(value)
    if (!negated) return { state: "error", field: "whole", error: "invalid" }
    value = negated
  }
  return { state: "ok", value }
}

function reciprocalText(value: Exact): string {
  const { n, d } = value.coefficient
  if (n < BigInt(0)) return rationalText({ coefficient: { n: -d, d: -n } })
  return rationalText({ coefficient: { n: d, d: n } })
}

function fractionSteps(
  left: Exact,
  right: Exact,
  operation: FractionOperation,
  value: Exact
): string[] {
  const a = rationalText(left)
  const b = rationalText(right)
  const symbol = operationSymbol[operation]
  if (operation === "add" || operation === "subtract") {
    const { n: n1, d: d1 } = left.coefficient
    const { n: n2, d: d2 } = right.coefficient
    const common = (d1 * d2) / bigGcd(d1, d2)
    const term1 = `${(n1 * (common / d1)).toString()}/${common.toString()}`
    const term2 = `${(n2 * (common / d2)).toString()}/${common.toString()}`
    return [
      `${a} ${symbol} ${b} = ${term1} ${symbol} ${term2}`,
      `${term1} ${symbol} ${term2} = ${rationalText(value)}`,
    ]
  }
  if (operation === "multiply") {
    const { n: n1, d: d1 } = left.coefficient
    const { n: n2, d: d2 } = right.coefficient
    return [
      `${a} × ${b} = (${n1.toString()}×${n2.toString()})/(${d1.toString()}×${d2.toString()})`,
      `= ${rationalText(value)}`,
    ]
  }
  return [
    `${a} ÷ ${b} = ${a} × ${reciprocalText(right)}`,
    `= ${rationalText(value)}`,
  ]
}

export function evaluateFractions(
  leftInput: FractionOperand,
  rightInput: FractionOperand,
  operation: FractionOperation
): FractionOutcome {
  const left = parseFraction(leftInput)
  const right = parseFraction(rightInput)
  if (left.state === "error")
    return { state: "error", error: left.error === "invalid" ? "invalid" : "denominatorZero" }
  if (right.state === "error")
    return { state: "error", error: right.error === "invalid" ? "invalid" : "denominatorZero" }
  if (left.state !== "ok" || right.state !== "ok") return { state: "empty" }

  if (operation === "divide" && isZero(right.value))
    return { state: "error", error: "divideByZero" }
  const symbol =
    operation === "add"
      ? "+"
      : operation === "subtract"
        ? "-"
        : operation === "multiply"
          ? "*"
          : "/"
  const value = exactBinary(symbol, left.value, right.value)
  if (!value) return { state: "error", error: "invalid" }
  const percent = exactBinary("*", value, exactInteger(100))
  return {
    state: "ok",
    fraction: rationalText(value),
    mixed: mixedText(value),
    decimal: decimalString(value),
    percent: percent ? `${decimalString(percent)}%` : null,
    steps: fractionSteps(left.value, right.value, operation, value),
  }
}

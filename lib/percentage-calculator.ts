import { exactBinary, exactNegate, type Exact } from "./scientific-exact"
import {
  combineFields,
  decimalString,
  exactInteger,
  isZero,
  magnitudeString,
  parseDecimalField,
} from "./calc-rational"

const zero = BigInt(0)
const hundred = exactInteger(100)

export type PercentMode = "of" | "whatPercent" | "change" | "adjust" | "findBase"
export type PercentAdjustDirection = "increase" | "decrease"
export type PercentDirection = PercentAdjustDirection | "none"
export type PercentError = "invalid" | "zeroA" | "zeroPercent" | "zeroY"

export type PercentOutcome =
  | { state: "empty" }
  | { state: "error"; error: PercentError }
  | { state: "ok"; value: string; steps: string[] }

export type ChangeOutcome =
  | { state: "empty" }
  | { state: "error"; error: PercentError }
  | {
      state: "ok"
      percent: string
      difference: string
      direction: PercentDirection
      steps: string[]
    }

export type AdjustOutcome =
  | { state: "empty" }
  | { state: "error"; error: PercentError }
  | { state: "ok"; result: string; amount: string; steps: string[] }

function fields(
  ...texts: string[]
):
  | { status: "empty" }
  | { status: "invalid" }
  | { status: "ok"; values: Exact[] } {
  return combineFields(...texts.map(parseDecimalField))
}

/** X% of Y. */
export function percentOf(xText: string, yText: string): PercentOutcome {
  const parsed = fields(xText, yText)
  if (parsed.status === "invalid") return { state: "error", error: "invalid" }
  if (parsed.status === "empty") return { state: "empty" }
  const [x, y] = parsed.values
  const rate = exactBinary("/", x, hundred)
  const result = rate && exactBinary("*", rate, y)
  if (!rate || !result) return { state: "error", error: "invalid" }
  return {
    state: "ok",
    value: decimalString(result),
    steps: [
      `${decimalString(x)} ÷ 100 = ${decimalString(rate)}`,
      `${decimalString(rate)} × ${decimalString(y)} = ${decimalString(result)}`,
    ],
  }
}

/** X is what % of Y. */
export function whatPercent(xText: string, yText: string): PercentOutcome {
  const parsed = fields(xText, yText)
  if (parsed.status === "invalid") return { state: "error", error: "invalid" }
  if (parsed.status === "empty") return { state: "empty" }
  const [x, y] = parsed.values
  if (isZero(y)) return { state: "error", error: "zeroY" }
  const quotient = exactBinary("/", x, y)
  const result = quotient && exactBinary("*", quotient, hundred)
  if (!quotient || !result) return { state: "error", error: "invalid" }
  return {
    state: "ok",
    value: decimalString(result),
    steps: [
      `${decimalString(x)} ÷ ${decimalString(y)} = ${decimalString(quotient)}`,
      `${decimalString(quotient)} × 100 = ${decimalString(result)}`,
    ],
  }
}

/** Percent change from A to B. A must not be 0. */
export function percentChange(aText: string, bText: string): ChangeOutcome {
  const parsed = fields(aText, bText)
  if (parsed.status === "invalid") return { state: "error", error: "invalid" }
  if (parsed.status === "empty") return { state: "empty" }
  const [a, b] = parsed.values
  if (isZero(a)) return { state: "error", error: "zeroA" }
  const difference = exactBinary("-", b, a)
  const rate = difference && exactBinary("/", difference, a)
  const percent = rate && exactBinary("*", rate, hundred)
  if (!difference || !rate || !percent) return { state: "error", error: "invalid" }
  const direction: PercentDirection =
    percent.coefficient.n > zero
      ? "increase"
      : percent.coefficient.n < zero
        ? "decrease"
        : "none"
  return {
    state: "ok",
    percent: magnitudeString(percent),
    difference: decimalString(difference),
    direction,
    steps: [
      `${decimalString(b)} − ${decimalString(a)} = ${decimalString(difference)}`,
      `${decimalString(difference)} ÷ ${decimalString(a)} = ${decimalString(rate)}`,
      `${decimalString(rate)} × 100 = ${magnitudeString(percent)}%`,
    ],
  }
}

/** Increase or decrease a number by X%. */
export function adjustPercent(
  valueText: string,
  percentText: string,
  direction: PercentAdjustDirection
): AdjustOutcome {
  const parsed = fields(valueText, percentText)
  if (parsed.status === "invalid") return { state: "error", error: "invalid" }
  if (parsed.status === "empty") return { state: "empty" }
  const [value, percent] = parsed.values
  const rate = exactBinary("/", percent, hundred)
  const amount = rate && exactBinary("*", value, rate)
  if (!rate || !amount) return { state: "error", error: "invalid" }
  const delta = direction === "increase" ? amount : exactNegate(amount)
  const result = delta && exactBinary("+", value, delta)
  if (!delta || !result) return { state: "error", error: "invalid" }
  const sign = direction === "increase" ? "+" : "−"
  return {
    state: "ok",
    result: decimalString(result),
    amount: magnitudeString(amount),
    steps: [
      `${decimalString(percent)} ÷ 100 = ${decimalString(rate)}`,
      `${decimalString(value)} × (1 ${sign} ${decimalString(rate)}) = ${decimalString(result)}`,
    ],
  }
}

/** X is P% of what. P must not be 0. */
export function findBase(xText: string, percentText: string): PercentOutcome {
  const parsed = fields(xText, percentText)
  if (parsed.status === "invalid") return { state: "error", error: "invalid" }
  if (parsed.status === "empty") return { state: "empty" }
  const [x, percent] = parsed.values
  if (isZero(percent)) return { state: "error", error: "zeroPercent" }
  const rate = exactBinary("/", percent, hundred)
  const result = rate && exactBinary("/", x, rate)
  if (!rate || !result) return { state: "error", error: "invalid" }
  return {
    state: "ok",
    value: decimalString(result),
    steps: [
      `${decimalString(percent)} ÷ 100 = ${decimalString(rate)}`,
      `${decimalString(x)} ÷ ${decimalString(rate)} = ${decimalString(result)}`,
    ],
  }
}

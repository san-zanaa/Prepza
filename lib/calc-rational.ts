import { exactDecimal, type Exact } from "./scientific-exact"

const zero = BigInt(0)
const one = BigInt(1)
const two = BigInt(2)
const ten = BigInt(10)

export type FieldState =
  | { status: "empty" }
  | { status: "invalid" }
  | { status: "ok"; value: Exact }

/** Bengali digits are accepted anywhere a number is typed or pasted. */
export function normalizeDigits(text: string): string {
  return text.replace(/[০-৯]/g, (digit) =>
    String(digit.charCodeAt(0) - 0x09e6)
  )
}

const decimalPattern = /^[+-]?(\d+(\.\d*)?|\.\d+)$/

export function parseDecimalField(text: string): FieldState {
  const normalized = normalizeDigits(text).trim()
  if (!normalized) return { status: "empty" }
  if (!decimalPattern.test(normalized)) return { status: "invalid" }
  const value = exactDecimal(normalized)
  return value ? { status: "ok", value } : { status: "invalid" }
}

/** Any invalid field wins over empty; empty wins over ok. */
export function combineFields(
  ...states: FieldState[]
):
  | { status: "empty" }
  | { status: "invalid" }
  | { status: "ok"; values: Exact[] } {
  const values: Exact[] = []
  for (const state of states) {
    if (state.status === "invalid") return { status: "invalid" }
    if (state.status === "empty") return { status: "empty" }
    values.push(state.value)
  }
  return { status: "ok", values }
}

export function exactInteger(value: number): Exact {
  return { coefficient: { n: BigInt(value), d: one } }
}

export function exactRatio(n: bigint, d: bigint): Exact {
  return { coefficient: { n, d } }
}

export function isZero(value: Exact): boolean {
  return value.coefficient.n === zero
}

export function isNegative(value: Exact): boolean {
  return value.coefficient.n < zero
}

/** Rounds to `places` decimals (max 10), half away from zero. */
export function decimalString(value: Exact, places = 10, trim = true): string {
  const { n, d } = value.coefficient
  const count = Math.min(10, Math.max(0, Math.trunc(places)))
  const negative = n < zero
  const magnitude = negative ? -n : n
  const scale = ten ** BigInt(count)
  const rounded = (magnitude * scale + d / two) / d
  const sign = negative && rounded !== zero ? "-" : ""
  const whole = rounded / scale
  if (count === 0) return sign + whole.toString()
  const fraction = (rounded % scale).toString().padStart(count, "0")
  const digits = trim ? fraction.replace(/0+$/, "") : fraction
  return digits ? `${sign}${whole}.${digits}` : `${sign}${whole}`
}

/** Unsigned magnitude of a value, e.g. "-25" -> "25". */
export function magnitudeString(value: Exact): string {
  return decimalString(value).replace(/^-/, "")
}

/** Plain text for a simplified fraction, e.g. "5/6" or "3". */
export function rationalText(value: Exact): string {
  const { n, d } = value.coefficient
  return d === one ? n.toString() : `${n}/${d}`
}

/** Textbook mixed number, e.g. "4 1/4". */
export function mixedText(value: Exact): string {
  const { n, d } = value.coefficient
  if (d === one || (n > -d && n < d)) return rationalText(value)
  const negative = n < zero
  const magnitude = negative ? -n : n
  const whole = magnitude / d
  const remainder = magnitude % d
  const sign = negative ? "-" : ""
  if (remainder === zero) return `${sign}${whole}`
  return `${sign}${whole} ${remainder}/${d}`
}

export function bigGcd(a: bigint, b: bigint): bigint {
  if (a < zero) a = -a
  if (b < zero) b = -b
  while (b) [a, b] = [b, a % b]
  return a
}

import {
  decimalString,
  exactInteger,
  isNegative,
  parseDecimalField,
} from "./calc-rational"
import { exactBinary, type Exact } from "./scientific-exact"

export type TaxMode = "add" | "remove"
export type TaxError = "invalid" | "negative" | "amountRange" | "rateRange"
export type TaxOutcome =
  | { state: "empty" }
  | { state: "error"; error: TaxError; field: "amount" | "rate" }
  | {
      state: "ok"
      before: string
      tax: string
      total: string
      rate: string
      raw: string
    }

function compare(value: Exact, limit: bigint) {
  return value.coefficient.n > limit * value.coefficient.d
}
function op(operator: "+" | "-" | "*" | "/", a: Exact, b: Exact): Exact {
  const result = exactBinary(operator, a, b)
  if (!result)
    throw new RangeError("Exact calculation exceeded supported range")
  return result
}
function rounded(value: Exact): Exact {
  const { n, d } = value.coefficient
  return {
    coefficient: { n: (n * BigInt(100) + d / BigInt(2)) / d, d: BigInt(100) },
  }
}
function exactMoney(value: Exact) {
  return decimalString(value, 2, false)
}

export function calculateTax(
  mode: TaxMode,
  amountText: string,
  rateText: string
): TaxOutcome {
  const amount = parseDecimalField(amountText)
  const rate = parseDecimalField(rateText)
  for (const [field, parsed] of [
    ["amount", amount],
    ["rate", rate],
  ] as const) {
    if (parsed.status === "invalid")
      return { state: "error", error: "invalid", field }
    if (parsed.status === "ok") {
      if (isNegative(parsed.value))
        return { state: "error", error: "negative", field }
      if (
        compare(
          parsed.value,
          field === "amount" ? BigInt("1000000000000") : BigInt(100)
        )
      )
        return {
          state: "error",
          error: field === "amount" ? "amountRange" : "rateRange",
          field,
        }
    }
  }
  if (amount.status !== "ok" || rate.status !== "ok") return { state: "empty" }
  const hundred = exactInteger(100)
  const fraction = op("/", rate.value, hundred)
  const input = rounded(amount.value)
  const raw =
    mode === "add"
      ? op("*", amount.value, fraction)
      : op("/", amount.value, op("+", exactInteger(1), fraction))
  const first = rounded(raw)
  const before = mode === "add" ? input : first
  const tax = mode === "add" ? first : op("-", input, first)
  const total = mode === "add" ? op("+", input, first) : input
  return {
    state: "ok",
    before: exactMoney(before),
    tax: exactMoney(tax),
    total: exactMoney(total),
    rate: decimalString(rate.value),
    raw: decimalString(raw, 10),
  }
}

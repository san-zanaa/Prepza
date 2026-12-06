import { exactBinary, type Exact } from "./scientific-exact"
import { decimalString, exactInteger, parseDecimalField } from "./calc-rational"

const MAX_NUMBERS = 200

export type AverageError = "invalid" | "tooMany" | "overflow"

export type AverageOutcome =
  | { state: "empty" }
  | { state: "error"; error: AverageError }
  | {
      state: "ok"
      values: string[]
      mean: Exact
      sum: Exact
      count: number
    }

/** Validate a single number input field; empty is allowed until all are empty. */
export function validateAverageField(text: string): "invalid" | null {
  return parseDecimalField(text).status === "invalid" ? "invalid" : null
}

/** Evaluate arithmetic mean from an array of dynamic input strings. */
export function evaluateAverageInputs(
  inputs: readonly string[]
): AverageOutcome {
  const values: Exact[] = []

  for (const text of inputs) {
    const state = parseDecimalField(text)
    if (state.status === "invalid") {
      return { state: "error", error: "invalid" }
    }
    if (state.status === "ok") {
      values.push(state.value)
    }
  }

  if (values.length === 0) return { state: "empty" }
  if (values.length > MAX_NUMBERS) {
    return { state: "error", error: "tooMany" }
  }

  let sum: Exact | undefined
  for (const value of values) {
    sum = sum ? exactBinary("+", sum, value) : value
    if (!sum) return { state: "error", error: "overflow" }
  }

  const count = values.length
  if (!sum) return { state: "empty" }

  const mean = exactBinary("/", sum, exactInteger(count))
  if (!mean) return { state: "error", error: "overflow" }

  return {
    state: "ok",
    values: values.map((value) => decimalString(value)),
    mean,
    sum,
    count,
  }
}

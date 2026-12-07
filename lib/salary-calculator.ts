import {
  decimalString,
  rationalText,
  exactInteger,
  isNegative,
  parseDecimalField,
} from "./calc-rational"
import { exactBinary, type Exact } from "./scientific-exact"

export const periods = [
  "hourly",
  "daily",
  "weekly",
  "biweekly",
  "monthly",
  "quarterly",
  "yearly",
] as const
export type SalaryPeriod = (typeof periods)[number]
export type SalaryField = "amount" | "hours" | "days" | "weeks"
export type SalaryError =
  | "invalid"
  | "negative"
  | "amountRange"
  | "hoursRange"
  | "daysRange"
  | "weeksRange"
  | "hoursPerDay"
export type SalaryOutcome =
  | { state: "empty" }
  | { state: "error"; field: SalaryField; error: SalaryError }
  | {
      state: "ok"
      values: Record<SalaryPeriod, string>
      factors: Record<SalaryPeriod, string>
      yearly: string
      exactYearly: string
    }

type Input = {
  amount: string
  period: SalaryPeriod
  hours: string
  days: string
  weeks: string
}

function product(a: Exact, b: Exact): Exact {
  const value = exactBinary("*", a, b)
  if (!value) throw new RangeError("Exact calculation exceeded supported range")
  return value
}
function divide(a: Exact, b: Exact): Exact {
  const value = exactBinary("/", a, b)
  if (!value) throw new RangeError("Exact calculation exceeded supported range")
  return value
}
function exceeds(value: Exact, limit: number) {
  return value.coefficient.n > BigInt(limit) * value.coefficient.d
}

export function calculateSalary(input: Input): SalaryOutcome {
  const fields = {
    amount: parseDecimalField(input.amount),
    hours: parseDecimalField(input.hours),
    days: parseDecimalField(input.days),
    weeks: parseDecimalField(input.weeks),
  }
  for (const field of ["amount", "hours", "days", "weeks"] as const) {
    const parsed = fields[field]
    if (parsed.status === "invalid")
      return { state: "error", field, error: "invalid" }
    if (parsed.status !== "ok") continue
    if (isNegative(parsed.value))
      return { state: "error", field, error: "negative" }
    const value = parsed.value
    if (field === "amount" && exceeds(value, 1_000_000_000_000))
      return { state: "error", field, error: "amountRange" }
    if (
      field === "hours" &&
      (value.coefficient.n < value.coefficient.d || exceeds(value, 168))
    )
      return { state: "error", field, error: "hoursRange" }
    if (
      field === "days" &&
      (value.coefficient.n < value.coefficient.d || exceeds(value, 7))
    )
      return { state: "error", field, error: "daysRange" }
    if (
      field === "weeks" &&
      (value.coefficient.d !== BigInt(1) ||
        value.coefficient.n < BigInt(1) ||
        exceeds(value, 53))
    )
      return { state: "error", field, error: "weeksRange" }
  }
  if (
    fields.amount.status !== "ok" ||
    fields.hours.status !== "ok" ||
    fields.days.status !== "ok" ||
    fields.weeks.status !== "ok"
  )
    return { state: "empty" }
  const { amount, hours, days, weeks } = {
    amount: fields.amount.value,
    hours: fields.hours.value,
    days: fields.days.value,
    weeks: fields.weeks.value,
  }
  if (
    hours.coefficient.n * days.coefficient.d >
    BigInt(24) * days.coefficient.n * hours.coefficient.d
  )
    return { state: "error", field: "hours", error: "hoursPerDay" }
  const factors = {
    hourly: product(hours, weeks),
    daily: product(days, weeks),
    weekly: weeks,
    biweekly: divide(weeks, exactInteger(2)),
    monthly: exactInteger(12),
    quarterly: exactInteger(4),
    yearly: exactInteger(1),
  }
  const yearly = product(amount, factors[input.period])
  const values = Object.fromEntries(
    periods.map((period) => [
      period,
      decimalString(divide(yearly, factors[period]), 2, false),
    ])
  ) as Record<SalaryPeriod, string>
  const factorText = Object.fromEntries(
    periods.map((period) => [period, decimalString(factors[period], 10)])
  ) as Record<SalaryPeriod, string>
  return { state: "ok", values, factors: factorText, yearly: values.yearly, exactYearly: rationalText(yearly) }
}

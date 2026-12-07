import { exactInteger, parseDecimalField } from "./calc-rational"
import { exactBinary, exactValue } from "./scientific-exact"

// placeholder no-op to avoid missing module; actual helpers below

export type SavingsFrequency = "monthly" | "yearly"

export type SavingsInput = {
  startingBalance: string
  deposit: string
  frequency: SavingsFrequency
  years: string
  months: string
  rate: string
}

export type SavingsYearRow = {
  year: number
  deposited: number
  interest: number
  balance: number
  partialMonths: number
}

export type SavingsResult = {
  finalBalance: number
  totalDeposited: number
  interestEarned: number
  years: number
  months: number
  rows: SavingsYearRow[]
  chart: SavingsYearRow[]
}

export type SavingsError = "empty" | "duration" | "range" | "rate" | "negative"

function normalizeDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
}

export function parseAmount(value: string): number | null {
  const normalized = normalizeDigits(value.trim()).replace(/,/g, "")
  if (normalized === "") return 0
  const n = Number(normalized)
  if (!Number.isFinite(n)) return null
  return n
}

export function validateSavings(input: SavingsInput): SavingsError | null {
  const start = parseAmount(input.startingBalance)
  const deposit = parseAmount(input.deposit)
  const years = parseAmount(input.years)
  const months = parseAmount(input.months)
  const rate = parseAmount(input.rate)
  if (
    start === null ||
    deposit === null ||
    years === null ||
    months === null ||
    rate === null
  )
    return "negative"
  if (start < 0 || deposit < 0 || years < 0 || months < 0 || rate < 0)
    return "negative"
  if (start === 0 && deposit === 0) return "empty"
  const totalMonths = Math.round(years * 12 + months)
  if (totalMonths < 1) return "duration"
  if (totalMonths > 1200) return "range"
  if (rate > 100) return "rate"
  return null
}

export function calculateSavings(input: SavingsInput): SavingsResult | null {
  const error = validateSavings(input)
  if (error) return null
  const start = parseAmount(input.startingBalance) ?? 0
  const deposit = parseAmount(input.deposit) ?? 0
  const yearsIn = parseAmount(input.years) ?? 0
  const monthsIn = parseAmount(input.months) ?? 0
  const rate = parseAmount(input.rate) ?? 0
  const n = Math.round(yearsIn * 12 + monthsIn)

  const monthlyRate = rate / 100 / 12
  const exactStart = parseDecimalField(String(start))
  const exactDeposit = parseDecimalField(String(deposit))
  const exactTotal = (count: number) => {
    if (exactStart.status !== "ok" || exactDeposit.status !== "ok")
      return start + deposit * count
    const product = exactBinary("*", exactDeposit.value, exactInteger(count))
    const total = exactBinary("+", exactStart.value, product)
    return total ? exactValue(total) : start + deposit * count
  }
  let balance = start
  let cumulative = start
  let depositCount = 0
  const rows: SavingsYearRow[] = []
  for (let month = 1; month <= n; month++) {
    const due = input.frequency === "monthly" || (month - 1) % 12 === 0
    if (due) {
      depositCount++
      balance += deposit
      cumulative += deposit
    }
    if (rate === 0) {
      balance = exactTotal(depositCount)
      cumulative = balance
    } else {
      balance *= 1 + monthlyRate
    }
    if (month % 12 === 0 || month === n) {
      rows.push({
        year: Math.ceil(month / 12),
        deposited: cumulative,
        interest: rate === 0 ? 0 : balance - cumulative,
        balance,
        partialMonths: month % 12 || 12,
      })
    }
  }
  const totalDep =
    rate === 0 ? exactTotal(depositCount) : start + deposit * depositCount
  const finalBalance = balance
  const interestEarned = rate === 0 ? 0 : finalBalance - totalDep
  const step = Math.ceil(rows.length / 40)
  const chart = rows.filter(
    (_, index) => (index + 1) % step === 0 || index === rows.length - 1
  )

  return {
    finalBalance,
    totalDeposited: totalDep,
    interestEarned,
    years: Math.floor(n / 12),
    months: n % 12,
    rows,
    chart,
  }
}

export function formatMoney(value: number): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

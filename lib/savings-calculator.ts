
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

export type SavingsError =
  | "empty"
  | "duration"
  | "range"
  | "rate"
  | "negative"

function normalizeDigits(value: string): string {
  return value.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
}

export function parseAmount(value: string): number | null {
  const normalized = normalizeDigits(value.trim()).replace(/,/g, "")
  if (normalized === "") return 0
  const n = Number(normalized)
  if (!Number.isFinite(n)) return null
  return n
}

function toCents(value: string): bigint | null {
  const n = parseAmount(value)
  if (n === null || n < 0) return null
  return BigInt(Math.round(n * 100))
}

export function validateSavings(input: SavingsInput): SavingsError | null {
  const start = parseAmount(input.startingBalance)
  const deposit = parseAmount(input.deposit)
  const years = parseAmount(input.years)
  const months = parseAmount(input.months)
  const rate = parseAmount(input.rate)
  if (start === null || deposit === null || years === null || months === null || rate === null) return "negative"
  if (start < 0 || deposit < 0 || years < 0 || months < 0 || rate < 0) return "negative"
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

  const useExact = rate === 0
  let balance = start
  let totalDeposited = start

  const monthlyRate = rate / 100 / 12

  // month-by-month
  const monthBalances: number[] = []
  for (let m = 1; m <= n; m++) {
    const depositDue =
      input.frequency === "monthly" ||
      (input.frequency === "yearly" && (m - 1) % 12 === 0)
    if (depositDue) {
      balance = balance + deposit
      totalDeposited = totalDeposited + deposit
    }
    if (useExact) {
      // keep as number but exact-ish via cents not needed for 0 interest
    }
    balance = balance * (1 + monthlyRate)
    monthBalances.push(balance)
  }

  // rows per year
  const numYears = Math.ceil(n / 12)
  const rows: SavingsYearRow[] = []
  // recompute per-year deposits/interest from month slices
  let bal = start
  let cumDeposited = start
  for (let y = 0; y < numYears; y++) {
    const monthsInYear = Math.min(12, n - y * 12)
    let depThisYear = 0
    const startBal = bal
    for (let i = 0; i < monthsInYear; i++) {
      const m = y * 12 + i + 1
      const depositDue =
        input.frequency === "monthly" ||
        (input.frequency === "yearly" && (m - 1) % 12 === 0)
      if (depositDue) {
        bal = bal + deposit
        cumDeposited = cumDeposited + deposit
        depThisYear = depThisYear + deposit
      }
      bal = bal * (1 + monthlyRate)
    }
    const interestThisYear = bal - startBal - depThisYear
    rows.push({
      year: y + 1,
      deposited: cumDeposited,
      interest: cumDeposited === 0 ? 0 : cumDeposited, // placeholder replaced below
      balance: bal,
      partialMonths: monthsInYear,
    })
    // fix interest cumulative: store cumulative interest
    rows[rows.length - 1].interest = cumDeposited > 0 ? bal - (cumDeposited - start) - start : bal - start
  }

  // Recompute interest cumulative properly
  for (const r of rows) {
    r.interest = r.balance - (r.deposited)
    // deposited includes starting balance; interest = balance - deposited (starting balance counted as deposited)
    r.interest = r.balance - r.deposited
  }

  const finalBalance = monthBalances.length ? monthBalances[monthBalances.length - 1] : start
  const totalDepositedFinal = start + (input.frequency === "monthly" ? deposit * n : deposit * Math.floor((n - 1) / 12 + 1))
  // Actually count deposits:
  let depositCount = 0
  for (let m = 1; m <= n; m++) {
    const due =
      input.frequency === "monthly" ||
      (input.frequency === "yearly" && (m - 1) % 12 === 0)
    if (due) depositCount++
  }
  const totalDep = start + deposit * depositCount

  // chart sampling
  let chart = rows
  if (rows.length > 40) {
    const step = Math.ceil(rows.length / 40)
    chart = rows.filter((_, i) => i % step === 0 || i === rows.length - 1)
  }

  // fix interest earned
  const interestEarned = finalBalance - totalDep

  // fix rows interest cumulative
  for (const r of rows) {
    r.interest = r.balance - r.deposited
  }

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
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

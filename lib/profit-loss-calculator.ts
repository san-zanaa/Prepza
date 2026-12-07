import { exactBinary, type Exact } from "./scientific-exact"
import {
  decimalString,
  exactInteger,
  isNegative,
  isZero,
  magnitudeString,
  parseDecimalField,
} from "./calc-rational"

const one = BigInt(1)
const hundred = exactInteger(100)
const oneExact = exactInteger(1)

export type ProfitLossMode = "profitLoss" | "findSp" | "findCp"
export type ProfitLossDirection = "profit" | "loss"
export type ProfitLossBasis = "cost" | "selling"
export type ProfitLossOutcomeKind = "profit" | "loss" | "breakeven"

export type ProfitLossError =
  | "invalid"
  | "negative"
  | "cpZero"
  | "invalidQuantity"
  | "lossOver100"
  | "loss100OrMore"
  | "profit100OrMore"

export type CompareProfitLossOutcome =
  | { state: "empty" }
  | { state: "error"; error: ProfitLossError }
  | {
      state: "ok"
      kind: ProfitLossOutcomeKind
      cp: string
      sp: string
      quantity: string
      amountPerUnit: string
      totalAmount: string
      percentOnCost: string
      marginOnSelling: string | null
      steps: string[]
    }

export type FindPriceOutcome =
  | { state: "empty" }
  | { state: "error"; error: ProfitLossError }
  | {
      state: "ok"
      kind: ProfitLossOutcomeKind
      price: string
      amount: string
      cp: string
      sp: string
      steps: string[]
    }

export function validateNonNegativeField(
  text: string,
  zeroError?: "cpZero"
): ProfitLossError | null {
  const state = parseDecimalField(text)
  if (state.status === "empty") return null
  if (state.status === "invalid") return "invalid"
  if (isNegative(state.value)) return "negative"
  if (zeroError && isZero(state.value)) return zeroError
  return null
}

export function validateQuantityField(text: string): ProfitLossError | null {
  const state = parseDecimalField(text)
  if (state.status === "empty") return null
  if (state.status === "invalid") return "invalid"
  if (isNegative(state.value)) return "negative"
  if (state.value.coefficient.d !== one || state.value.coefficient.n < one) {
    return "invalidQuantity"
  }
  return null
}

function parseNonNegative(text: string):
  | { status: "empty" }
  | { status: "error"; error: ProfitLossError }
  | { status: "ok"; value: Exact } {
  const state = parseDecimalField(text)
  if (state.status === "empty") return { status: "empty" }
  if (state.status === "invalid") return { status: "error", error: "invalid" }
  if (isNegative(state.value)) return { status: "error", error: "negative" }
  return { status: "ok", value: state.value }
}

/** Mode 1: Compare Cost Price (CP) and Selling Price (SP) with optional quantity. */
export function evaluateProfitLoss(
  cpText: string,
  spText: string,
  quantityText = ""
): CompareProfitLossOutcome {
  const cpState = parseNonNegative(cpText)
  const spState = parseNonNegative(spText)
  const qtyErr = validateQuantityField(quantityText)

  if (cpState.status === "error") return { state: "error", error: cpState.error }
  if (cpState.status === "ok" && isZero(cpState.value)) {
    return { state: "error", error: "cpZero" }
  }
  if (spState.status === "error") return { state: "error", error: spState.error }
  if (qtyErr) return { state: "error", error: qtyErr }

  if (cpState.status === "empty" || spState.status === "empty") {
    return { state: "empty" }
  }

  const cp = cpState.value
  const sp = spState.value
  const qtyParsed = parseDecimalField(quantityText)
  const qty = qtyParsed.status === "ok" ? qtyParsed.value : oneExact

  const diff = exactBinary("-", sp, cp)
  if (!diff) return { state: "error", error: "invalid" }

  const kind: ProfitLossOutcomeKind =
    diff.coefficient.n > BigInt(0)
      ? "profit"
      : diff.coefficient.n < BigInt(0)
        ? "loss"
        : "breakeven"

  const absDiff = exactBinary(
    kind === "loss" ? "-" : "-",
    kind === "loss" ? cp : sp,
    kind === "loss" ? sp : cp
  )
  const totalDiff = absDiff && exactBinary("*", absDiff, qty)
  const costRatio = absDiff && exactBinary("/", absDiff, cp)
  const percentOnCost = costRatio && exactBinary("*", costRatio, hundred)

  if (!absDiff || !totalDiff || !costRatio || !percentOnCost) {
    return { state: "error", error: "invalid" }
  }

  let marginOnSelling: string | null = null
  let marginRatio: Exact | undefined
  if (!isZero(sp)) {
    marginRatio = exactBinary("/", absDiff, sp)
    const margin = marginRatio && exactBinary("*", marginRatio, hundred)
    if (!margin) return { state: "error", error: "invalid" }
    marginOnSelling = decimalString(margin)
  }

  const cpStr = decimalString(cp)
  const spStr = decimalString(sp)
  const qtyStr = decimalString(qty)
  const perUnitStr = magnitudeString(absDiff)
  const totalStr = magnitudeString(totalDiff)
  const pctStr = decimalString(percentOnCost)

  const steps: string[] = []
  if (kind === "profit") {
    steps.push(`Profit = SP − CP = ${spStr} − ${cpStr} = ${perUnitStr}`)
  } else if (kind === "loss") {
    steps.push(`Loss = CP − SP = ${cpStr} − ${spStr} = ${perUnitStr}`)
  } else {
    steps.push(`SP − CP = ${spStr} − ${cpStr} = 0`)
  }
  if (qty.coefficient.n > one) {
    steps.push(`Total (${qtyStr}) = ${perUnitStr} × ${qtyStr} = ${totalStr}`)
  }
  const label = kind === "loss" ? "Loss" : "Profit"
  steps.push(`${label} % = (${perUnitStr} ÷ ${cpStr}) × 100 = ${pctStr}%`)
  if (marginOnSelling !== null) {
    steps.push(
      `Margin % = (${perUnitStr} ÷ ${spStr}) × 100 = ${marginOnSelling}%`
    )
  }

  return {
    state: "ok",
    kind,
    cp: cpStr,
    sp: spStr,
    quantity: qtyStr,
    amountPerUnit: perUnitStr,
    totalAmount: totalStr,
    percentOnCost: pctStr,
    marginOnSelling,
    steps,
  }
}

/** Mode 2: Find Selling Price (SP) from Cost Price (CP) and percentage. */
export function findSellingPrice(
  cpText: string,
  percentText: string,
  direction: ProfitLossDirection,
  basis: ProfitLossBasis
): FindPriceOutcome {
  const cpState = parseNonNegative(cpText)
  const pctState = parseNonNegative(percentText)

  if (cpState.status === "error") return { state: "error", error: cpState.error }
  if (pctState.status === "error") return { state: "error", error: pctState.error }

  if (pctState.status === "ok") {
    const pNum = pctState.value.coefficient.n
    const pDen = pctState.value.coefficient.d
    const hundredNum = BigInt(100) * pDen
    if (basis === "cost" && direction === "loss" && pNum > hundredNum) {
      return { state: "error", error: "lossOver100" }
    }
    if (basis === "selling" && direction === "profit" && pNum >= hundredNum) {
      return { state: "error", error: "profit100OrMore" }
    }
  }

  if (cpState.status === "empty" || pctState.status === "empty") {
    return { state: "empty" }
  }

  const cp = cpState.value
  const pct = pctState.value
  const rate = exactBinary("/", pct, hundred)
  if (!rate) return { state: "error", error: "invalid" }

  const signOp = direction === "profit" ? "+" : "-"
  const factor = exactBinary(signOp, oneExact, rate)
  const inverseFactor = exactBinary(
    direction === "profit" ? "-" : "+",
    oneExact,
    rate
  )

  const sp =
    basis === "cost"
      ? factor && exactBinary("*", cp, factor)
      : inverseFactor && exactBinary("/", cp, inverseFactor)

  if (!sp) return { state: "error", error: "invalid" }

  const diff = exactBinary("-", sp, cp)
  if (!diff) return { state: "error", error: "invalid" }

  const kind: ProfitLossOutcomeKind = isZero(pct)
    ? "breakeven"
    : direction === "profit"
      ? "profit"
      : "loss"

  const cpStr = decimalString(cp)
  const spStr = decimalString(sp)
  const pctStr = decimalString(pct)
  const rateStr = decimalString(rate)
  const amountStr = magnitudeString(diff)

  const steps =
    basis === "cost"
      ? [
          `${pctStr} ÷ 100 = ${rateStr}`,
          `SP = ${cpStr} × (1 ${direction === "profit" ? "+" : "−"} ${rateStr}) = ${spStr}`,
          `${direction === "profit" ? "Profit" : "Loss"} = ${amountStr}`,
        ]
      : [
          `${pctStr} ÷ 100 = ${rateStr}`,
          `SP = ${cpStr} ÷ (1 ${direction === "profit" ? "−" : "+"} ${rateStr}) = ${spStr}`,
          `${direction === "profit" ? "Profit" : "Loss"} = ${amountStr}`,
        ]

  return {
    state: "ok",
    kind,
    price: spStr,
    amount: amountStr,
    cp: cpStr,
    sp: spStr,
    steps,
  }
}

/** Mode 3: Find Cost Price (CP) from Selling Price (SP) and percentage. */
export function findCostPrice(
  spText: string,
  percentText: string,
  direction: ProfitLossDirection,
  basis: ProfitLossBasis
): FindPriceOutcome {
  const spState = parseNonNegative(spText)
  const pctState = parseNonNegative(percentText)

  if (spState.status === "error") return { state: "error", error: spState.error }
  if (pctState.status === "error") return { state: "error", error: pctState.error }

  if (pctState.status === "ok") {
    const pNum = pctState.value.coefficient.n
    const pDen = pctState.value.coefficient.d
    const hundredNum = BigInt(100) * pDen
    if (basis === "cost" && direction === "loss" && pNum >= hundredNum) {
      return { state: "error", error: "loss100OrMore" }
    }
    if (basis === "selling" && direction === "profit" && pNum >= hundredNum) {
      return { state: "error", error: "profit100OrMore" }
    }
  }

  if (spState.status === "empty" || pctState.status === "empty") {
    return { state: "empty" }
  }

  const sp = spState.value
  const pct = pctState.value
  const rate = exactBinary("/", pct, hundred)
  if (!rate) return { state: "error", error: "invalid" }

  const factor = exactBinary(direction === "profit" ? "+" : "-", oneExact, rate)
  const sellingFactor = exactBinary(
    direction === "profit" ? "-" : "+",
    oneExact,
    rate
  )

  const cp =
    basis === "cost"
      ? factor && exactBinary("/", sp, factor)
      : sellingFactor && exactBinary("*", sp, sellingFactor)

  if (!cp) return { state: "error", error: "invalid" }

  const diff = exactBinary("-", sp, cp)
  if (!diff) return { state: "error", error: "invalid" }

  const kind: ProfitLossOutcomeKind = isZero(pct)
    ? "breakeven"
    : direction === "profit"
      ? "profit"
      : "loss"

  const cpStr = decimalString(cp)
  const spStr = decimalString(sp)
  const pctStr = decimalString(pct)
  const rateStr = decimalString(rate)
  const amountStr = magnitudeString(diff)

  const steps =
    basis === "cost"
      ? [
          `${pctStr} ÷ 100 = ${rateStr}`,
          `CP = ${spStr} ÷ (1 ${direction === "profit" ? "+" : "−"} ${rateStr}) = ${cpStr}`,
          `${direction === "profit" ? "Profit" : "Loss"} = ${amountStr}`,
        ]
      : [
          `${pctStr} ÷ 100 = ${rateStr}`,
          `CP = ${spStr} × (1 ${direction === "profit" ? "−" : "+"} ${rateStr}) = ${cpStr}`,
          `${direction === "profit" ? "Profit" : "Loss"} = ${amountStr}`,
        ]

  return {
    state: "ok",
    kind,
    price: cpStr,
    amount: amountStr,
    cp: cpStr,
    sp: spStr,
    steps,
  }
}

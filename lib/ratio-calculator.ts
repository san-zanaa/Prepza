import { exactBinary, type Exact } from "./scientific-exact"
import {
  bigGcd,
  decimalString,
  exactInteger,
  exactRatio,
  isNegative,
  isZero,
  normalizeDigits,
  parseDecimalField,
} from "./calc-rational"

const zero = BigInt(0)
const one = BigInt(1)
const ten = BigInt(10)
const hundred = exactInteger(100)

export type RatioMode = "simplify" | "equivalent" | "compare" | "divide"
export type RatioError =
  | "invalid"
  | "negative"
  | "allZero"
  | "zeroTerm"
  | "zeroMultiplier"
  | "zeroAmount"

export type SimplifyOutcome =
  | { state: "empty" }
  | { state: "error"; error: RatioError }
  | {
      state: "ok"
      originalTerms: string[]
      scaledTerms: string[]
      scaleFactor: string
      terms: string[]
      gcd: string
      shares: string[]
    }

export type EquivalentMultiple = {
  factor: string
  ratio: string
}

export type EquivalentOutcome =
  | { state: "empty" }
  | { state: "error"; error: RatioError }
  | {
      state: "ok"
      originalTerms: string[]
      multiplier: string
      terms: string[]
      simplified: string[] | null
      multiples: EquivalentMultiple[]
    }

export type CompareRelation = "greater" | "smaller" | "equal"

export type CompareOutcome =
  | { state: "empty" }
  | { state: "error"; error: RatioError }
  | {
      state: "ok"
      relation: CompareRelation
      symbol: ">" | "<" | "="
      firstRatio: string
      secondRatio: string
      firstValue: string
      secondValue: string
      crossFirst: string
      crossSecond: string
      a: string
      b: string
      c: string
      d: string
    }

export type DivideShare = {
  term: string
  share: string
  percent: string
}

export type DivideOutcome =
  | { state: "empty" }
  | { state: "error"; error: RatioError }
  | {
      state: "ok"
      amount: string
      totalParts: string
      unitValue: string
      shares: DivideShare[]
    }

/** Validate a single non-empty ratio or amount input field. */
export function validateRatioField(
  text: string,
  zeroError?: "zeroTerm" | "zeroMultiplier" | "zeroAmount"
): RatioError | null {
  const state = parseDecimalField(text)
  if (state.status === "empty") return null
  if (state.status === "invalid") return "invalid"
  if (isNegative(state.value)) return "negative"
  if (zeroError && isZero(state.value)) return zeroError
  return null
}

function parseTerms(texts: readonly string[]):
  | { status: "empty" }
  | { status: "error"; error: RatioError }
  | { status: "ok"; values: Exact[] } {
  const values: Exact[] = []
  let hasEmpty = false
  for (const text of texts) {
    const state = parseDecimalField(text)
    if (state.status === "invalid") return { status: "error", error: "invalid" }
    if (state.status === "empty") {
      hasEmpty = true
      continue
    }
    if (isNegative(state.value)) return { status: "error", error: "negative" }
    values.push(state.value)
  }
  if (hasEmpty || values.length !== texts.length || values.length === 0) {
    return { status: "empty" }
  }
  return { status: "ok", values }
}

/** Reduce non-negative decimal terms to the smallest whole-number ratio. */
export function simplifyRatio(termTexts: readonly string[]): SimplifyOutcome {
  const parsed = parseTerms(termTexts)
  if (parsed.status === "error") return { state: "error", error: parsed.error }
  if (parsed.status === "empty") return { state: "empty" }
  const values = parsed.values

  // Decimal places come from the typed text: coefficients are stored in
  // lowest terms, so the denominator alone cannot tell how many places were
  // entered (1.5 is stored as 3/2, not 15/10).
  let maxPlaces = 0
  for (const text of termTexts) {
    const normalized = normalizeDigits(text).trim()
    const dot = normalized.indexOf(".")
    if (dot < 0) continue
    const places = normalized.length - dot - 1
    if (places > maxPlaces) maxPlaces = places
  }
  const factor = ten ** BigInt(maxPlaces)
  const scaled: bigint[] = []
  let divisor = zero
  for (const value of values) {
    const { n, d } = value.coefficient
    const wholeNumber = n * (factor / d)
    scaled.push(wholeNumber)
    divisor = bigGcd(divisor, wholeNumber)
  }
  if (divisor === zero) return { state: "error", error: "allZero" }

  const terms = scaled.map((value) => (value / divisor).toString())
  const total = scaled.reduce((sum, value) => sum + value, zero)
  const shares = scaled.map((value) =>
    decimalString(exactRatio(value * BigInt(100), total))
  )

  return {
    state: "ok",
    originalTerms: values.map((value) => decimalString(value)),
    scaledTerms: scaled.map((value) => value.toString()),
    scaleFactor: factor.toString(),
    terms,
    gcd: divisor.toString(),
    shares,
  }
}

/** Multiply a ratio by a positive multiplier to find an equivalent ratio. */
export function equivalentRatio(
  termTexts: readonly string[],
  multiplierText: string
): EquivalentOutcome {
  const parsedTerms = parseTerms(termTexts)
  const multState = parseDecimalField(multiplierText)

  if (parsedTerms.status === "error") {
    return { state: "error", error: parsedTerms.error }
  }
  if (multState.status === "invalid") {
    return { state: "error", error: "invalid" }
  }
  if (multState.status === "ok") {
    if (isNegative(multState.value)) {
      return { state: "error", error: "negative" }
    }
    if (isZero(multState.value)) {
      return { state: "error", error: "zeroMultiplier" }
    }
  }
  if (parsedTerms.status === "empty") {
    return { state: "empty" }
  }

  const values = parsedTerms.values
  if (values.every(isZero)) {
    return { state: "error", error: "allZero" }
  }
  if (multState.status === "empty") {
    return { state: "empty" }
  }

  const multiplier = multState.value
  const resultTerms: string[] = []
  for (const value of values) {
    const product = exactBinary("*", value, multiplier)
    if (!product) return { state: "error", error: "invalid" }
    resultTerms.push(decimalString(product))
  }

  const simplifiedOutcome = simplifyRatio(termTexts)
  const simplified =
    simplifiedOutcome.state === "ok" ? simplifiedOutcome.terms : null

  const sampleFactors = [2, 3, 4, 5]
  const multiples: EquivalentMultiple[] = []
  for (const factor of sampleFactors) {
    const factorExact = exactInteger(factor)
    const scaledParts = values
      .map((value) => exactBinary("*", value, factorExact))
      .filter((item): item is Exact => Boolean(item))
    if (scaledParts.length === values.length) {
      multiples.push({
        factor: String(factor),
        ratio: scaledParts.map((item) => decimalString(item)).join(":"),
      })
    }
  }

  return {
    state: "ok",
    originalTerms: values.map((value) => decimalString(value)),
    multiplier: decimalString(multiplier),
    terms: resultTerms,
    simplified,
    multiples,
  }
}

/** Compare two ratios a:b and c:d by cross multiplication. */
export function compareRatio(
  aText: string,
  bText: string,
  cText: string,
  dText: string
): CompareOutcome {
  const bState = parseDecimalField(bText)
  const dState = parseDecimalField(dText)
  const parsed = parseTerms([aText, bText, cText, dText])
  if (parsed.status === "error") return { state: "error", error: parsed.error }
  if (
    (bState.status === "ok" && isZero(bState.value)) ||
    (dState.status === "ok" && isZero(dState.value))
  ) {
    return { state: "error", error: "zeroTerm" }
  }
  if (parsed.status === "empty") return { state: "empty" }

  const [a, b, c, d] = parsed.values
  if (isZero(b) || isZero(d)) return { state: "error", error: "zeroTerm" }

  const firstValue = exactBinary("/", a, b)
  const secondValue = exactBinary("/", c, d)
  const crossFirst = exactBinary("*", a, d)
  const crossSecond = exactBinary("*", c, b)
  if (!firstValue || !secondValue || !crossFirst || !crossSecond) {
    return { state: "error", error: "invalid" }
  }

  const leftN = crossFirst.coefficient.n * crossSecond.coefficient.d
  const rightN = crossSecond.coefficient.n * crossFirst.coefficient.d
  const relation: CompareRelation =
    leftN === rightN ? "equal" : leftN > rightN ? "greater" : "smaller"
  const symbol: ">" | "<" | "=" =
    relation === "equal" ? "=" : relation === "greater" ? ">" : "<"

  const aStr = decimalString(a)
  const bStr = decimalString(b)
  const cStr = decimalString(c)
  const dStr = decimalString(d)

  return {
    state: "ok",
    relation,
    symbol,
    firstRatio: `${aStr}:${bStr}`,
    secondRatio: `${cStr}:${dStr}`,
    firstValue: decimalString(firstValue),
    secondValue: decimalString(secondValue),
    crossFirst: decimalString(crossFirst),
    crossSecond: decimalString(crossSecond),
    a: aStr,
    b: bStr,
    c: cStr,
    d: dStr,
  }
}

/** Divide a positive amount in a given ratio (two or more terms). */
export function divideAmountByRatio(
  amountText: string,
  termTexts: readonly string[]
): DivideOutcome {
  const amountState = parseDecimalField(amountText)
  const parsedTerms = parseTerms(termTexts)

  if (amountState.status === "invalid") {
    return { state: "error", error: "invalid" }
  }
  if (amountState.status === "ok") {
    if (isNegative(amountState.value)) {
      return { state: "error", error: "negative" }
    }
    if (isZero(amountState.value)) {
      return { state: "error", error: "zeroAmount" }
    }
  }
  if (parsedTerms.status === "error") {
    return { state: "error", error: parsedTerms.error }
  }
  if (parsedTerms.status === "empty") {
    return { state: "empty" }
  }

  const values = parsedTerms.values
  let totalParts: Exact = { coefficient: { n: zero, d: one } }
  for (const value of values) {
    const next = exactBinary("+", totalParts, value)
    if (!next) return { state: "error", error: "invalid" }
    totalParts = next
  }
  if (isZero(totalParts)) {
    return { state: "error", error: "allZero" }
  }
  if (amountState.status === "empty") {
    return { state: "empty" }
  }

  const amount = amountState.value
  const unitValue = exactBinary("/", amount, totalParts)
  if (!unitValue) return { state: "error", error: "invalid" }

  const shares: DivideShare[] = []
  for (const value of values) {
    const numerator = exactBinary("*", amount, value)
    const share = numerator && exactBinary("/", numerator, totalParts)
    const pctNum = exactBinary("*", value, hundred)
    const percent = pctNum && exactBinary("/", pctNum, totalParts)
    if (!share || !percent) return { state: "error", error: "invalid" }
    shares.push({
      term: decimalString(value),
      share: decimalString(share),
      percent: decimalString(percent),
    })
  }

  return {
    state: "ok",
    amount: decimalString(amount),
    totalParts: decimalString(totalParts),
    unitValue: decimalString(unitValue),
    shares,
  }
}

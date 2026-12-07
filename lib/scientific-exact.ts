const zero = BigInt(0)
const one = BigInt(1)
const limit = BigInt("1000000000000000000000000000000")

export type Rational = { n: bigint; d: bigint }
export type Exact = {
  coefficient: Rational
  symbol?: "pi" | "root"
  radicand?: number
}

function gcd(a: bigint, b: bigint): bigint {
  if (a < zero) a = -a
  while (b) [a, b] = [b, a % b]
  return a
}

function rational(n: bigint, d: bigint): Rational | undefined {
  if (!d) return
  if (d < zero) {
    n = -n
    d = -d
  }
  const divisor = gcd(n, d)
  n /= divisor
  d /= divisor
  if (n < -limit || n > limit || d > limit) return
  return { n, d }
}

export function exactDecimal(text: string): Exact | undefined {
  const [mantissa, exponent = "0"] = text.toLowerCase().split("e")
  const [whole, fract = ""] = mantissa.split(".")
  const places = fract.length - Number(exponent)
  if (Math.abs(places) > 30 || whole.length + fract.length > 32) return
  const n = BigInt(whole + fract)
  const powers = BigInt(10) ** BigInt(Math.abs(places))
  const coefficient =
    places >= 0 ? rational(n, powers) : rational(n * powers, one)
  return coefficient && { coefficient }
}

export function exactNumber(value: number): Exact | undefined {
  return Number.isFinite(value) ? exactDecimal(String(value)) : undefined
}

export function exactNegate(value?: Exact): Exact | undefined {
  return (
    value && {
      ...value,
      coefficient: { ...value.coefficient, n: -value.coefficient.n },
    }
  )
}

export function exactBinary(
  operator: "+" | "-" | "*" | "/",
  left?: Exact,
  right?: Exact
): Exact | undefined {
  if (!left || !right) return
  const { n: a, d: b } = left.coefficient
  const { n: c, d: d } = right.coefficient
  if (operator === "+" || operator === "-") {
    if (a === zero) return operator === "+" ? right : exactNegate(right)
    if (c === zero) return left
    if (left.symbol !== right.symbol || left.radicand !== right.radicand) return
    const coefficient = rational(a * d + (operator === "+" ? c : -c) * b, b * d)
    return coefficient && { ...left, coefficient }
  }
  if (operator === "/" && c === zero) return
  if (a === zero || c === zero) return exactNumber(0)

  if (
    left.symbol === "root" &&
    right.symbol === "root" &&
    left.radicand === right.radicand
  ) {
    const coefficient =
      operator === "*"
        ? rational(a * c * BigInt(left.radicand!), b * d)
        : rational(a * d, b * c)
    return coefficient && { coefficient }
  }
  if (left.symbol && right.symbol) {
    if (
      operator === "/" &&
      left.symbol === right.symbol &&
      left.symbol === "pi"
    ) {
      const coefficient = rational(a * d, b * c)
      return coefficient && { coefficient }
    }
    return
  }
  if (operator === "/" && right.symbol === "pi") return
  const symbol = left.symbol ? left : right
  const coefficient =
    operator === "*"
      ? rational(a * c, b * d)
      : rational(a * d, b * c * BigInt(right.radicand ?? 1))
  return coefficient && { ...symbol, coefficient }
}

export function exactPower(
  base: Exact | undefined,
  exponent: number
): Exact | undefined {
  if (!base || !Number.isInteger(exponent) || Math.abs(exponent) > 32) return
  let result = exactNumber(1)
  const factor = exponent < 0 ? exactBinary("/", result, base) : base
  for (let i = 0; i < Math.abs(exponent); i++)
    result = exactBinary("*", result, factor)
  return result
}

export function exactRoot(value?: Exact): Exact | undefined {
  if (!value || value.symbol) return
  const { n, d } = value.coefficient
  if (n === zero) return value
  const product = n * d
  if (product < zero || product > BigInt(10_000_000)) return
  let radicand = Number(product)
  let factor = 1
  for (let i = 2; i * i <= radicand; i++) {
    while (radicand % (i * i) === 0) {
      radicand /= i * i
      factor *= i
    }
  }
  const coefficient = rational(BigInt(factor), d)
  return (
    coefficient &&
    (radicand === 1
      ? { coefficient }
      : { coefficient, symbol: "root", radicand })
  )
}

export function exactValue(exact: Exact): number {
  const { n, d } = exact.coefficient
  const multiplier =
    exact.symbol === "pi"
      ? Math.PI
      : exact.symbol === "root"
        ? Math.sqrt(exact.radicand!)
        : 1
  return (Number(n) / Number(d)) * multiplier
}

export type ExactDisplay = {
  whole?: string
  numerator: string
  denominator?: string
}

export function formatExact(exact: Exact, mixed = false): ExactDisplay {
  const { n, d } = exact.coefficient
  if (!n) return { numerator: "0" }
  const negative = n < zero
  const magnitude = negative ? -n : n
  const sign = negative ? "−" : ""
  const symbol =
    exact.symbol === "pi"
      ? "π"
      : exact.symbol === "root"
        ? `√${exact.radicand}`
        : ""
  if (mixed && !symbol && d !== one && magnitude > d) {
    return {
      whole: sign + magnitude / d,
      numerator: String(magnitude % d),
      denominator: String(d),
    }
  }
  return {
    numerator:
      sign + (symbol && magnitude === one ? "" : String(magnitude)) + symbol,
    denominator: d === one ? undefined : String(d),
  }
}

export function isDisplayExact(exact: Exact): boolean {
  // Long rational approximations belong in the numeric display.
  const { n, d } = exact.coefficient
  return (
    Boolean(exact.symbol) ||
    (d !== one &&
      (n < zero ? -n : n) <= BigInt(9999999999) &&
      d <= BigInt(9999999999))
  )
}

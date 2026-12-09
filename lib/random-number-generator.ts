export type NumberMode = "integer" | "decimal"

export type RandomNumberOptions = {
  minimum: number
  maximum: number
  quantity: number
  mode: NumberMode
  unique: boolean
  precision: number
}
export type RandomNumberResult = {
  values: number[]
  formatted: string[]
}

export function randomBigIntBelow(
  bound: bigint,
  fillRandom: (bytes: Uint8Array) => void = (bytes) => {
    if (!globalThis.crypto?.getRandomValues) throw new Error("crypto-unavailable")
    globalThis.crypto.getRandomValues(bytes)
  }
): bigint {
  if (bound <= BigInt(0)) throw new RangeError("bound-must-be-positive")
  if (bound === BigInt(1)) return BigInt(0)

  const bitLength = (bound - BigInt(1)).toString(2).length
  const byteLength = Math.ceil(bitLength / 8)
  const excessBits = byteLength * 8 - bitLength
  const bytes = new Uint8Array(byteLength)
  while (true) {
    fillRandom(bytes)
    if (excessBits > 0) bytes[0] &= 0xff >>> excessBits
    let candidate = BigInt(0)
    for (const byte of bytes) candidate = (candidate << BigInt(8)) | BigInt(byte)
    if (candidate < bound) return candidate
  }
}

function secureIntegerValues(
  minimum: bigint,
  maximum: bigint,
  quantity: number,
  unique: boolean,
  fillRandom?: (bytes: Uint8Array) => void
): bigint[] {
  const count = maximum - minimum + BigInt(1)
  if (unique && BigInt(quantity) > count) throw new RangeError("unique-range-too-small")
  if (!unique) {
    return Array.from({ length: quantity }, () => minimum + randomBigIntBelow(count, fillRandom))
  }

  // Partial Fisher–Yates over a virtual range avoids allocating the whole interval.
  const swaps = new Map<bigint, bigint>()
  const results: bigint[] = []
  let remaining = count
  for (let index = 0; index < quantity; index += 1) {
    const selectedIndex = randomBigIntBelow(remaining, fillRandom)
    const lastIndex = remaining - BigInt(1)
    const selected = swaps.get(selectedIndex) ?? selectedIndex
    const lastValue = swaps.get(lastIndex) ?? lastIndex
    swaps.set(selectedIndex, lastValue)
    swaps.delete(lastIndex)
    results.push(minimum + selected)
    remaining -= BigInt(1)
  }
  return results
}

function formatFixed(value: bigint, precision: number): string {
  if (precision === 0) return value.toString()
  const scale = BigInt(10) ** BigInt(precision)
  const negative = value < BigInt(0)
  const absolute = negative ? -value : value
  const whole = absolute / scale
  const fraction = (absolute % scale).toString().padStart(precision, "0")
  return `${negative ? "-" : ""}${whole}.${fraction}`
}

export function validateRandomNumberOptions(options: RandomNumberOptions): string | null {
  const { minimum, maximum, quantity, mode, unique, precision } = options
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum)) return "invalid-range"
  if (minimum > maximum) return "minimum-greater-than-maximum"
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) return "invalid-quantity"
  if (!Number.isInteger(precision) || precision < 0 || precision > 10) return "invalid-precision"
  if (mode === "integer" && (!Number.isSafeInteger(minimum) || !Number.isSafeInteger(maximum))) {
    return "integer-range-required"
  }
  if (mode === "integer" && unique && BigInt(quantity) > BigInt(maximum) - BigInt(minimum) + BigInt(1)) {
    return "unique-range-too-small"
  }
  if (mode === "decimal") {
    const scale = 10 ** precision
    const lower = Math.ceil(minimum * scale - Number.EPSILON * Math.max(1, Math.abs(minimum * scale)) * 4)
    const upper = Math.floor(maximum * scale + Number.EPSILON * Math.max(1, Math.abs(maximum * scale)) * 4)
    if (!Number.isSafeInteger(lower) || !Number.isSafeInteger(upper)) return "decimal-range-too-large"
    if (lower > upper) return "no-decimal-values-in-range"
  }
  return null
}

export function generateRandomNumbers(
  options: RandomNumberOptions,
  fillRandom?: (bytes: Uint8Array) => void
): RandomNumberResult {
  const error = validateRandomNumberOptions(options)
  if (error) throw new RangeError(error)

  if (options.mode === "integer") {
    const values = secureIntegerValues(
      BigInt(options.minimum), BigInt(options.maximum), options.quantity, options.unique, fillRandom
    ).map(Number)
    return { values, formatted: values.map((value) => String(value)) }
  }

  const scale = 10 ** options.precision
  const lower = Math.ceil(options.minimum * scale - Number.EPSILON * Math.max(1, Math.abs(options.minimum * scale)) * 4)
  const upper = Math.floor(options.maximum * scale + Number.EPSILON * Math.max(1, Math.abs(options.maximum * scale)) * 4)
  const units = secureIntegerValues(BigInt(lower), BigInt(upper), options.quantity, false, fillRandom)
  return {
    values: units.map((value) => Number(value) / scale),
    formatted: units.map((value) => formatFixed(value, options.precision)),
  }
}

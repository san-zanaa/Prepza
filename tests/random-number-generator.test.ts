import assert from "node:assert/strict"
import test from "node:test"

import {
  generateRandomNumbers,
  randomBigIntBelow,
  validateRandomNumberOptions,
} from "../lib/random-number-generator.ts"

function bytesFrom(...samples: number[]) {
  let index = 0
  return (bytes: Uint8Array) => {
    bytes.fill(samples[index++] ?? 0)
  }
}

test("rejection sampling avoids modulo bias by rejecting values outside the bound", () => {
  const samples = bytesFrom(15, 7)
  assert.equal(randomBigIntBelow(BigInt(10), samples), BigInt(7))
})
test("generates signed integer ranges and includes a degenerate boundary", () => {
  const negative = generateRandomNumbers(
    { minimum: -5, maximum: -3, quantity: 1, mode: "integer", unique: false, precision: 2 },
    bytesFrom(2)
  )
  assert.deepEqual(negative.values, [-3])
  assert.deepEqual(generateRandomNumbers(
    { minimum: 12, maximum: 12, quantity: 1, mode: "integer", unique: false, precision: 2 },
    bytesFrom()
  ).values, [12])
})

test("unique mode yields distinct values and rejects impossible counts", () => {
  const result = generateRandomNumbers(
    { minimum: 1, maximum: 3, quantity: 3, mode: "integer", unique: true, precision: 2 },
    bytesFrom(0, 0, 0)
  )
  assert.equal(new Set(result.values).size, 3)
  assert.equal(validateRandomNumberOptions({
    minimum: 1, maximum: 2, quantity: 3, mode: "integer", unique: true, precision: 2,
  }), "unique-range-too-small")
})

test("generates fixed precision decimal values within negative bounds", () => {
  const result = generateRandomNumbers(
    { minimum: -1, maximum: -0.95, quantity: 2, mode: "decimal", unique: false, precision: 2 },
    bytesFrom(0, 5)
  )
  assert.deepEqual(result.formatted, ["-1.00", "-0.95"])
  assert.ok(result.values.every((value) => value >= -1 && value <= -0.95))
})

test("validates empty, reversed, noninteger, and unrepresentable decimal ranges", () => {
  const base = { minimum: 0, maximum: 1, quantity: 1, mode: "integer" as const, unique: false, precision: 2 }
  assert.equal(validateRandomNumberOptions({ ...base, minimum: Number.NaN }), "invalid-range")
  assert.equal(validateRandomNumberOptions({ ...base, minimum: 2 }), "minimum-greater-than-maximum")
  assert.equal(validateRandomNumberOptions({ ...base, maximum: 1.5 }), "integer-range-required")
  assert.equal(validateRandomNumberOptions({ ...base, mode: "decimal", minimum: 0.001, maximum: 0.004, precision: 2 }), "no-decimal-values-in-range")
})

test("decimal formatted output keeps the requested precision", () => {
  const result = generateRandomNumbers(
    { minimum: 0, maximum: 1, quantity: 1, mode: "decimal", unique: false, precision: 3 },
    (bytes) => { bytes.fill(0); bytes[bytes.length - 1] = 123 }
  )
  assert.equal(result.formatted[0], "0.123")
})

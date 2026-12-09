import assert from "node:assert/strict"
import test from "node:test"

import {
  convertUnitValue,
  conversionRatio,
  formatUnitValue,
  getUnitCategory,
  temperatureFormula,
  unitCategories,
  unitQuickPairs,
} from "../lib/unit-converter.ts"

function close(actual: number, expected: number, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${actual} is not close to ${expected}`)
}

test("declares every requested category and supported unit exactly once", () => {
  assert.deepEqual(unitCategories.map(({ id }) => id), ["length", "mass", "volume", "area", "temperature", "time", "speed", "storage"])
  assert.deepEqual(unitCategories.map(({ units }) => units.length), [8, 7, 7, 6, 3, 6, 4, 10])
  for (const category of unitCategories) {
    assert.equal(new Set(category.units.map(({ id }) => id)).size, category.units.length)
    assert.ok(category.units.every(({ factor }) => Number.isFinite(factor) && factor > 0))
    assert.ok(category.units.some(({ id }) => id === unitQuickPairs[category.id][0]))
    assert.ok(category.units.some(({ id }) => id === unitQuickPairs[category.id][1]))
  }
})

test("converts length and mass using standard factors", () => {
  assert.equal(convertUnitValue(1000, "length", "meter", "kilometer"), 1)
  assert.equal(convertUnitValue(1, "length", "inch", "meter"), 0.0254)
  assert.equal(convertUnitValue(1, "length", "mile", "foot"), 5280)
  assert.equal(convertUnitValue(1, "mass", "kilogram", "gram"), 1000)
  close(convertUnitValue(1, "mass", "pound", "kilogram"), 0.45359237)
  close(convertUnitValue(1, "mass", "stone", "pound"), 14)
})

test("converts volume and area with US customary measures", () => {
  assert.equal(convertUnitValue(1, "volume", "liter", "milliliter"), 1000)
  assert.equal(convertUnitValue(1, "volume", "usGallon", "liter"), 3.785411784)
  close(convertUnitValue(1, "volume", "usCup", "fluidOunce"), 8)
  assert.equal(convertUnitValue(1, "area", "hectare", "squareMeter"), 10_000)
  close(convertUnitValue(1, "area", "acre", "squareFoot"), 43_560)
})

test("converts Celsius, Fahrenheit, and Kelvin with offsets and rejects below absolute zero", () => {
  assert.equal(convertUnitValue(0, "temperature", "celsius", "fahrenheit"), 32)
  assert.equal(convertUnitValue(32, "temperature", "fahrenheit", "celsius"), 0)
  assert.equal(convertUnitValue(0, "temperature", "celsius", "kelvin"), 273.15)
  assert.equal(convertUnitValue(273.15, "temperature", "kelvin", "celsius"), 0)
  assert.equal(convertUnitValue(212, "temperature", "fahrenheit", "kelvin"), 373.15)
  close(convertUnitValue(0, "temperature", "kelvin", "fahrenheit"), -459.67)
  assert.equal(temperatureFormula("fahrenheit", "celsius"), "(°F − 32) × 5/9")
  assert.throws(() => convertUnitValue(-1, "temperature", "kelvin", "celsius"), /below-absolute-zero/)
  assert.equal(convertUnitValue(-40, "temperature", "celsius", "fahrenheit"), -40)
})

test("converts time and speed units", () => {
  assert.equal(convertUnitValue(1, "time", "week", "day"), 7)
  assert.equal(convertUnitValue(90, "time", "minute", "hour"), 1.5)
  assert.equal(convertUnitValue(36, "speed", "kilometerPerHour", "meterPerSecond"), 10)
  assert.equal(convertUnitValue(1, "speed", "knot", "kilometerPerHour"), 1.852)
  assert.throws(() => convertUnitValue(-10, "speed", "meterPerSecond", "kilometerPerHour"), /negative-measurement/)
})

test("distinguishes decimal and binary storage units", () => {
  assert.equal(convertUnitValue(1, "storage", "kilobyte", "byte"), 1000)
  assert.equal(convertUnitValue(1, "storage", "kibibyte", "byte"), 1024)
  assert.equal(convertUnitValue(1, "storage", "kilobyte", "bit"), 8000)
  close(convertUnitValue(1, "storage", "gigabyte", "gibibyte"), 1_000_000_000 / 1024 ** 3)
  assert.equal(conversionRatio("storage", "kilobyte", "byte"), 1000)
  assert.throws(() => conversionRatio("temperature", "celsius", "fahrenheit"), /temperature-is-not-linear/)
})

test("handles zero, negative valid values, and invalid conversion requests", () => {
  assert.equal(convertUnitValue(0, "length", "meter", "mile"), 0)
  assert.equal(convertUnitValue(-5, "temperature", "celsius", "celsius"), -5)
  assert.throws(() => convertUnitValue(-5, "length", "meter", "foot"), /negative-measurement/)
  assert.throws(() => convertUnitValue(Number.NaN, "length", "meter", "foot"), /invalid-value/)
  assert.throws(() => convertUnitValue(1, "length", "meter", "pound"), /unknown-unit/)
  assert.throws(() => getUnitCategory("unknown" as never), /unknown-unit-category/)
})

test("formats rounded outputs without exposing floating-point tails", () => {
  assert.equal(formatUnitValue(13.999999999999998, 4), "14")
  assert.equal(formatUnitValue(1.23456789, 3), "1.235")
  assert.equal(formatUnitValue(-0.125, 2), "-0.13")
  assert.equal(formatUnitValue(1234.5, 1, "bn-BD"), "১,২৩৪.৫")
  assert.throws(() => formatUnitValue(2, 13), /invalid-precision/)
})

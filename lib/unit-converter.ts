export type UnitCategoryId = "length" | "mass" | "volume" | "area" | "temperature" | "time" | "speed" | "storage"

export type UnitDefinition = {
  id: string
  nameKey: string
  symbol: string
  factor: number
  offset?: number
}

export type UnitCategory = {
  id: UnitCategoryId
  nameKey: string
  units: readonly UnitDefinition[]
}

function unit(id: string, name: string, symbol: string, factor: number, offset = 0): UnitDefinition {
  return { id, nameKey: `unitConverter.unit.${name}`, symbol, factor, ...(offset === 0 ? {} : { offset }) }
}

export const unitCategories: readonly UnitCategory[] = [
  { id: "length", nameKey: "unitConverter.category.length", units: [
    unit("millimeter", "millimeter", "mm", 0.001), unit("centimeter", "centimeter", "cm", 0.01),
    unit("meter", "meter", "m", 1), unit("kilometer", "kilometer", "km", 1000),
    unit("inch", "inch", "in", 0.0254), unit("foot", "foot", "ft", 0.3048),
    unit("yard", "yard", "yd", 0.9144), unit("mile", "mile", "mi", 1609.344),
  ] },
  { id: "mass", nameKey: "unitConverter.category.mass", units: [
    unit("milligram", "milligram", "mg", 0.001), unit("gram", "gram", "g", 1),
    unit("kilogram", "kilogram", "kg", 1000), unit("metricTon", "metricTon", "t", 1_000_000),
    unit("ounce", "ounce", "oz", 28.349523125), unit("pound", "pound", "lb", 453.59237),
    unit("stone", "stone", "st", 6350.29318),
  ] },
  { id: "volume", nameKey: "unitConverter.category.volume", units: [
    unit("milliliter", "milliliter", "mL", 0.001), unit("liter", "liter", "L", 1),
    unit("cubicMeter", "cubicMeter", "m³", 1000), unit("usGallon", "usGallon", "US gal", 3.785411784),
    unit("usQuart", "usQuart", "US qt", 0.946352946), unit("usCup", "usCup", "US cup", 0.2365882365),
    unit("fluidOunce", "fluidOunce", "US fl oz", 0.0295735295625),
  ] },
  { id: "area", nameKey: "unitConverter.category.area", units: [
    unit("squareMeter", "squareMeter", "m²", 1), unit("squareKilometer", "squareKilometer", "km²", 1_000_000),
    unit("squareFoot", "squareFoot", "ft²", 0.09290304), unit("squareYard", "squareYard", "yd²", 0.83612736),
    unit("acre", "acre", "ac", 4046.8564224), unit("hectare", "hectare", "ha", 10_000),
  ] },
  { id: "temperature", nameKey: "unitConverter.category.temperature", units: [
    unit("celsius", "celsius", "°C", 1), unit("fahrenheit", "fahrenheit", "°F", 5 / 9, -(32 * 5 / 9)),
    unit("kelvin", "kelvin", "K", 1, -273.15),
  ] },
  { id: "time", nameKey: "unitConverter.category.time", units: [
    unit("millisecond", "millisecond", "ms", 0.001), unit("second", "second", "s", 1),
    unit("minute", "minute", "min", 60), unit("hour", "hour", "h", 3600),
    unit("day", "day", "d", 86400), unit("week", "week", "wk", 604800),
  ] },
  { id: "speed", nameKey: "unitConverter.category.speed", units: [
    unit("meterPerSecond", "meterPerSecond", "m/s", 1), unit("kilometerPerHour", "kilometerPerHour", "km/h", 1 / 3.6),
    unit("milePerHour", "milePerHour", "mph", 0.44704), unit("knot", "knot", "kn", 0.5144444444444445),
  ] },
  { id: "storage", nameKey: "unitConverter.category.storage", units: [
    unit("bit", "bit", "bit", 1), unit("byte", "byte", "B", 8),
    unit("kilobyte", "kilobyte", "KB", 8_000), unit("megabyte", "megabyte", "MB", 8_000_000),
    unit("gigabyte", "gigabyte", "GB", 8_000_000_000), unit("terabyte", "terabyte", "TB", 8_000_000_000_000),
    unit("kibibyte", "kibibyte", "KiB", 8 * 1024), unit("mebibyte", "mebibyte", "MiB", 8 * 1024 ** 2),
    unit("gibibyte", "gibibyte", "GiB", 8 * 1024 ** 3), unit("tebibyte", "tebibyte", "TiB", 8 * 1024 ** 4),
  ] },
]

export const unitQuickPairs: Record<UnitCategoryId, readonly [string, string]> = {
  length: ["meter", "kilometer"], mass: ["kilogram", "pound"], volume: ["liter", "usGallon"],
  area: ["squareMeter", "squareFoot"], temperature: ["celsius", "fahrenheit"],
  time: ["minute", "hour"], speed: ["kilometerPerHour", "milePerHour"], storage: ["gigabyte", "gibibyte"],
}

export function getUnitCategory(categoryId: UnitCategoryId): UnitCategory {
  const category = unitCategories.find((item) => item.id === categoryId)
  if (!category) throw new RangeError("unknown-unit-category")
  return category
}

export function getUnit(categoryId: UnitCategoryId, unitId: string): UnitDefinition {
  const selectedUnit = getUnitCategory(categoryId).units.find((item) => item.id === unitId)
  if (!selectedUnit) throw new RangeError("unknown-unit")
  return selectedUnit
}

export function convertUnitValue(value: number, categoryId: UnitCategoryId, fromId: string, toId: string): number {
  if (!Number.isFinite(value)) throw new RangeError("invalid-value")
  if (value < 0 && categoryId !== "temperature") throw new RangeError("negative-measurement")
  const from = getUnit(categoryId, fromId)
  const to = getUnit(categoryId, toId)
  const baseValue = value * from.factor + (from.offset ?? 0)
  if (categoryId === "temperature" && baseValue < -273.15) throw new RangeError("below-absolute-zero")
  const result = (baseValue - (to.offset ?? 0)) / to.factor
  if (!Number.isFinite(result)) throw new RangeError("conversion-overflow")
  return Object.is(result, -0) ? 0 : result
}

export function conversionRatio(categoryId: UnitCategoryId, fromId: string, toId: string): number {
  if (categoryId === "temperature") throw new RangeError("temperature-is-not-linear")
  return getUnit(categoryId, fromId).factor / getUnit(categoryId, toId).factor
}

export function temperatureFormula(fromId: string, toId: string): string {
  const formulas: Record<string, string> = {
    "celsius:fahrenheit": "(°C × 9/5) + 32",
    "fahrenheit:celsius": "(°F − 32) × 5/9",
    "celsius:kelvin": "°C + 273.15",
    "kelvin:celsius": "K − 273.15",
    "fahrenheit:kelvin": "((°F − 32) × 5/9) + 273.15",
    "kelvin:fahrenheit": "((K − 273.15) × 9/5) + 32",
  }
  return formulas[`${fromId}:${toId}`] ?? "value remains unchanged"
}

export function formatUnitValue(value: number, precision: number, locale = "en-US"): string {
  if (!Number.isFinite(value)) throw new RangeError("invalid-value")
  if (!Number.isInteger(precision) || precision < 0 || precision > 12) throw new RangeError("invalid-precision")
  return new Intl.NumberFormat(locale, { maximumFractionDigits: precision, useGrouping: true }).format(value)
}

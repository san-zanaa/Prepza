export function parseHex(value: string) {
  const digits = value.trim().replace(/^#/, "")
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/i.test(digits)) return null
  const expanded =
    digits.length === 3
      ? [...digits].map((digit) => digit.repeat(2)).join("")
      : digits
  const number = Number.parseInt(expanded, 16)
  const red = number >> 16
  const green = (number >> 8) & 255
  const blue = number & 255
  const [r, g, b] = [red, green, blue].map((channel) => channel / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  const lightness = (max + min) / 2
  const saturation = delta ? delta / (1 - Math.abs(2 * lightness - 1)) : 0
  let hue = 0
  if (delta) {
    if (max === r) hue = (g - b) / delta
    else if (max === g) hue = 2 + (b - r) / delta
    else hue = 4 + (r - g) / delta
  }
  return {
    hex: `#${expanded.toUpperCase()}`,
    red,
    green,
    blue,
    rgb: `rgb(${red}, ${green}, ${blue})`,
    hsl: `hsl(${Math.round((hue * 60 + 360) % 360) % 360}, ${Math.round(saturation * 100)}%, ${Math.round(lightness * 100)}%)`,
  }
}

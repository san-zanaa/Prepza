import { fail } from "./scientific-modes"

export const bases = ["DEC", "HEX", "BIN", "OCT"] as const
export type Base = (typeof bases)[number]
const radios = { DEC: 10, HEX: 16, BIN: 2, OCT: 8 } as const
const prefixes = { d: "DEC", h: "HEX", b: "BIN", o: "OCT" } as const
const minimum = BigInt(-2147483648)
const maximum = BigInt(2147483647)
const mask = BigInt("0xffffffff")
const zero = BigInt(0)

export function allowsDigit(digit: string, base: Base): boolean {
  return /^[0-9A-F]$/.test(digit) && parseInt(digit, 16) < radios[base]
}

function checked(n: bigint) {
  if (n < minimum || n > maximum) fail("math")
  return n
}

export function formatBase(n: bigint, base: Base) {
  return (base === "DEC" ? n : BigInt.asUintN(32, n))
    .toString(radios[base])
    .toUpperCase()
}

export function evaluateBase(expression: string, mode: Base): bigint {
  if (!expression.trim() || expression.length > 512) fail("syntax")
  const source = expression
    .replace(/[×÷−]/g, (ch) => (ch === "×" ? "*" : ch === "÷" ? "/" : "-"))
    .replace(/\s+/g, "")
  const tokens =
    source.match(/Ans|xnor|xor|and|or|Neg|Not|[dhbo]?[0-9A-F]+|[()+*/-]|./g) ??
    []
  let index = 0
  const peek = () => tokens[index]
  function next(token: string) {
    if (peek() !== token) return false
    index++
    return true
  }

  function bitwise(): bigint {
    let left = conjunction()
    while (peek() === "or" || peek() === "xor" || peek() === "xnor") {
      const op = tokens[index++]
      const right = conjunction()
      left =
        op === "or"
          ? left | right
          : op === "xor"
            ? left ^ right
            : ~(left ^ right)
    }
    return left
  }

  function conjunction(): bigint {
    let value = sum()
    while (next("and")) value &= sum()
    return value
  }

  function sum(): bigint {
    let left = product()
    while (peek() === "+" || peek() === "-") {
      const op = tokens[index++]
      const right = product()
      left = checked(op === "+" ? left + right : left - right)
    }
    return left
  }

  function product(): bigint {
    let left = unary()
    while (peek() === "*" || peek() === "/") {
      const op = tokens[index++]
      const right = checked(unary())
      if (op === "/" && right === zero) fail("math")
      left = checked(op === "*" ? checked(left) * right : checked(left) / right)
    }
    return left
  }

  function unary(allowMinimumMagnitude = false): bigint {
    if (next("-")) return checked(-unary(true))
    if (next("+")) return checked(unary())
    const token = tokens[index++]
    if (token === "Neg" || token === "Not" || token === "(") {
      if (token !== "(" && !next("(")) fail("syntax")
      const n = bitwise()
      if (!next(")") && index < tokens.length) fail("syntax")
      return token === "Neg" ? checked(-n) : token === "Not" ? ~checked(n) : n
    }
    if (!/^[dhbo]?[0-9A-F]+$/.test(token ?? "")) fail("syntax")
    const prefix = prefixes[token[0] as keyof typeof prefixes]
    const base = prefix ?? mode
    const digits = prefix ? token.slice(1) : token
    let value = zero
    for (const digit of digits) {
      if (!allowsDigit(digit, base)) fail("syntax")
      value = value * BigInt(radios[base]) + BigInt(parseInt(digit, 16))
      if (value > mask) fail("math")
    }
    if (base !== "DEC") return BigInt.asIntN(32, value)
    if (value > (allowMinimumMagnitude ? -minimum : maximum)) fail("math")
    return value
  }

  const value = checked(bitwise())
  if (index !== tokens.length) fail("syntax")
  return value
}

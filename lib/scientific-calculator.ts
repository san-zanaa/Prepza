import {
  differentiate,
  findRoot,
  integrate,
  randomInteger,
} from "./scientific-numerics"

import {
  exactBinary,
  exactDecimal,
  exactNegate,
  exactNumber,
  exactPower,
  exactRoot,
  exactValue,
  type Exact,
} from "./scientific-exact"

export type AngleMode = "DEG" | "RAD" | "GRA"
export type CalculatorError = "syntax" | "divideByZero" | "domain" | "overflow"
export const variableNames = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "X",
  "Y",
  "M",
] as const
export type Variable = (typeof variableNames)[number]
export type Variables = Partial<Record<Variable, number>>

export type CalculatorOptions = {
  angleMode: AngleMode
  ans: number
  memory: number
  variables?: Variables
  roundDigits?: number
  roundSignificant?: number
}

export type CoordinateResult = { X: number; Y: number }
export type Evaluation =
  | {
      ok: true
      value: number
      exact?: Exact
      preferExact?: boolean
      coordinates?: CoordinateResult
    }
  | { ok: false; error: CalculatorError }
export type Calculation = { expression: string; result: string }

const functions = [
  "asinh",
  "acosh",
  "atanh",
  "sinh",
  "cosh",
  "tanh",
  "asin",
  "acos",
  "atan",
  "sqrt",
  "cbrt",
  "sin",
  "cos",
  "tan",
  "logBase",
  "log",
  "ln",
  "abs",
  "exp",
  "nthRoot",
  "mixed",
  "nPr",
  "nCr",
  "Pol",
  "Rec",
  "Rnd",
  "dms",
  "integral",
  "derivative",
  "sigma",
  "RanInt",
] as const
type CalculusFunction = "integral" | "derivative" | "sigma"

function isCalculus(name: string): name is CalculusFunction {
  return name === "integral" || name === "derivative" || name === "sigma"
}

type FunctionName = (typeof functions)[number]
const functionPattern = new RegExp(`^(?:${functions.join("|")})`)
type BinaryOperator = "+" | "-" | "*" | "/"

type Token =
  | { kind: "number"; text: string }
  | { kind: "function"; name: FunctionName }
  | { kind: "variable"; name: Variable }
  | {
      kind:
        | BinaryOperator
        | "^"
        | "%"
        | "!"
        | "("
        | ")"
        | ","
        | "π"
        | "e"
        | "Ans"
        | "root"
        | "cubeRoot"
        | "end"
        | "="
        | "nPr"
        | "nCr"
    }

class EvaluationError extends Error {
  constructor(readonly code: CalculatorError) {
    super(code)
  }
}

export const maxExpressionLength = 512

export function normalizeDms(expression: string) {
  return expression.replace(
    /(\d+(?:\.\d+)?)°(?:(\d+(?:\.\d+)?)[°'′])?(?:(\d+(?:\.\d+)?)[°"″])?/g,
    (_, degrees, minutes = "0", seconds = "0") =>
      `dms(${degrees},${minutes},${seconds})`
  )
}

function tokenize(expression: string): Token[] {
  if (expression.length > maxExpressionLength)
    throw new EvaluationError("syntax")
  const source = normalizeDms(expression)
    .replace(/[²³]/g, (power) => (power === "²" ? "^2" : "^3"))
    .replace(/[×÷−]/g, (symbol) =>
      symbol === "×" ? "*" : symbol === "÷" ? "/" : "-"
    )
  const tokens: Token[] = []
  let balance = 0

  for (let index = 0; index < source.length;) {
    const char = source[index]
    if (/\s/.test(char)) {
      index++
      continue
    }
    const rest = source.slice(index)
    const numeric = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest)?.[0]
    if (numeric) {
      tokens.push({ kind: "number", text: numeric })
      index += numeric.length
      continue
    }
    const name = functionPattern.exec(rest)?.[0] as FunctionName | undefined
    if (name) {
      const previous = tokens.at(-1)
      const infix =
        (name === "nPr" || name === "nCr") &&
        previous &&
        ["number", "variable", "Ans", "π", "e", ")", "!", "%"].includes(
          previous.kind
        )
      tokens.push(infix ? { kind: name } : { kind: "function", name })
      index += name.length
      continue
    }
    if (rest.startsWith("Ans")) {
      tokens.push({ kind: "Ans" })
      index += 3
      continue
    }
    if (/^[A-FXYM]$/.test(char)) {
      tokens.push({ kind: "variable", name: char as Variable })
      index++
      continue
    }
    switch (char) {
      case "(":
        balance++
        break
      case ")":
        if (--balance < 0) throw new EvaluationError("syntax")
        break
      case "+":
      case "-":
      case "*":
      case "/":
      case "^":
      case "%":
      case "!":
      case "=":
      case ",":
      case "π":
      case "e":
        break
      case "√":
        tokens.push({ kind: "root" })
        index++
        continue
      case "∛":
        tokens.push({ kind: "cubeRoot" })
        index++
        continue
      default:
        throw new EvaluationError("syntax")
    }
    tokens.push({ kind: char })
    index++
  }

  while (balance-- > 0) tokens.push({ kind: ")" })
  tokens.push({ kind: "end" })
  return tokens
}

function argumentTokens(tokens: Token[], start: number) {
  const parts: Token[][] = [[]]
  let depth = 0
  for (let index = start; index < tokens.length; index++) {
    const token = tokens[index]
    if (token.kind === "end") break
    if (token.kind === ")" && depth === 0) {
      return { parts, end: index + 1 }
    }
    if (token.kind === "," && depth === 0) {
      parts.push([])
      continue
    }
    if (token.kind === "(") depth++
    if (token.kind === ")") depth--
    parts.at(-1)!.push(token)
  }
  throw new EvaluationError("syntax")
}

export function expressionVariables(expression: string): Variable[] {
  try {
    const seen = new Set<Variable>()
    function collect(tokens: Token[], boundX: boolean) {
      for (let index = 0; index < tokens.length; index++) {
        const token = tokens[index]
        if (token.kind === "variable" && (!boundX || token.name !== "X"))
          seen.add(token.name)
        if (
          token.kind === "function" &&
          isCalculus(token.name) &&
          tokens[index + 1]?.kind === "("
        ) {
          const { parts, end } = argumentTokens(tokens, index + 2)
          const body = token.name === "integral" ? 2 : 0
          parts.forEach((part, i) => collect(part, boundX || i === body))
          index = end - 1
        }
      }
    }
    collect(tokenize(expression), false)
    return [...seen]
  } catch {
    return []
  }
}

type Operand = {
  value: number
  exact?: Exact
  preferExact?: boolean
  plain?: true
  relativePercent?: true
}
type Format = "norm1" | "norm2" | "fix" | "sci"
export type NumberSettings = { format: Format; digits: number }

function checked(value: number): number {
  if (Number.isNaN(value)) throw new EvaluationError("domain")
  if (!Number.isFinite(value)) throw new EvaluationError("overflow")
  return value
}

function result(value: number, exact?: Exact, preferExact?: boolean): Operand {
  return {
    value: checked(exact ? exactValue(exact) : value),
    exact,
    preferExact,
  }
}

function binary(op: BinaryOperator, left: Operand, right: Operand): Operand {
  if (op === "/" && right.value === 0) throw new EvaluationError("divideByZero")
  const a = left.value
  const b = right.value
  const value =
    op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : a / b
  return result(
    value,
    exactBinary(op, left.exact, right.exact),
    op === "/" || left.preferExact || right.preferExact
  )
}

function factorial(value: number): number {
  if (!Number.isInteger(value) || value < 0) throw new EvaluationError("domain")
  if (value > 170) throw new EvaluationError("overflow")
  let product = 1
  for (let factor = 2; factor <= value; factor++) product *= factor
  return product
}

function combinatorics(n: number, r: number, combination: boolean): number {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(r) || r < 0 || n < r)
    throw new EvaluationError("domain")
  const terms = combination ? Math.min(r, n - r) : r
  let product = 1
  for (let i = 1; i <= terms; i++) {
    product = checked(product * ((n - i + 1) / (combination ? i : 1)))
  }
  return Math.round(product)
}

const halfTurns: Record<AngleMode, number> = {
  DEG: 180,
  RAD: Math.PI,
  GRA: 200,
}

export function convertAngle(
  value: number,
  from: AngleMode,
  to: AngleMode
): number {
  return from === to ? value : (value / halfTurns[from]) * halfTurns[to]
}

function trig(
  name: "sin" | "cos" | "tan",
  value: number,
  mode: AngleMode
): Operand {
  const turn = (value % (2 * halfTurns[mode])) / halfTurns[mode]
  const quarter = turn * 2
  const cardinal = Math.round(quarter)
  if (
    quarter === 0 ||
    (cardinal !== 0 && Math.abs(quarter - cardinal) < 1e-14)
  ) {
    const quadrant = ((cardinal % 4) + 4) % 4
    if (name === "tan" && quadrant % 2) throw new EvaluationError("domain")
    const number =
      name === "sin"
        ? [0, 1, 0, -1][quadrant]
        : name === "cos"
          ? [1, 0, -1, 0][quadrant]
          : 0
    return result(number, exactNumber(number), true)
  }
  const numeric = Math[name](turn * Math.PI)
  const twelfths = turn * 12
  if (Math.abs(Math.round(twelfths) - twelfths) < 1e-14) {
    const magnitude = Math.abs(numeric)
    const known = [
      exactNumber(0.5),
      exactRoot(exactNumber(0.5)),
      exactRoot(exactNumber(0.75)),
      exactRoot(exactNumber(3)),
      exactRoot(exactBinary("/", exactNumber(1), exactNumber(3))),
      exactNumber(1),
    ]
    const matching = known.find(
      (value) => value && Math.abs(exactValue(value) - magnitude) < 1e-14
    )
    if (matching)
      return result(
        numeric,
        numeric < 0 ? exactNegate(matching) : matching,
        true
      )
  }
  return result(numeric)
}

function root(value: Operand): Operand {
  return result(Math.sqrt(value.value), exactRoot(value.exact), true)
}

function rounded(value: number, precision = 12): number {
  const number = Number(value.toPrecision(precision))
  return Number.isFinite(number) ? number : value
}

class Parser {
  private index = 0
  coordinates?: CoordinateResult

  constructor(
    private readonly tokens: Token[],
    private readonly options: CalculatorOptions,
    private readonly budget = { remaining: 100_000 }
  ) {}

  private peek() {
    return this.tokens[this.index]
  }

  private consume(kind: Token["kind"]) {
    if (this.peek().kind !== kind) return false
    this.index++
    return true
  }

  private expect(kind: Token["kind"]) {
    if (!this.consume(kind)) throw new EvaluationError("syntax")
  }

  parse() {
    this.budget.remaining -= this.tokens.length
    if (this.budget.remaining < 0) throw new EvaluationError("domain")
    const value = this.sum()
    this.expect("end")
    return value
  }

  private sum(): Operand {
    let left = this.product()
    while (true) {
      const { kind } = this.peek()
      if (kind !== "+" && kind !== "-") return left
      this.index++
      const right = this.product()
      left = binary(
        kind,
        left,
        right.relativePercent ? binary("*", left, right) : right
      )
    }
  }

  private product(): Operand {
    let left = this.combination()
    while (true) {
      const { kind } = this.peek()
      const implicit = [
        "(",
        "function",
        "π",
        "e",
        "Ans",
        "variable",
        "root",
        "cubeRoot",
      ].includes(kind)
      if (kind !== "*" && kind !== "/" && !implicit) return left
      if (!implicit) this.index++
      left = binary(kind === "/" ? "/" : "*", left, this.combination())
    }
  }

  private combination(): Operand {
    let left = this.unary()
    while (true) {
      const { kind } = this.peek()
      if (kind !== "nPr" && kind !== "nCr") return left
      this.index++
      const value = combinatorics(
        left.value,
        this.unary().value,
        kind === "nCr"
      )
      left = result(
        value,
        Number.isSafeInteger(value) ? exactNumber(value) : undefined
      )
    }
  }

  private unary(): Operand {
    if (this.consume("-")) {
      const value = this.unary()
      return result(-value.value, exactNegate(value.exact), value.preferExact)
    }
    if (this.consume("+")) return this.unary()
    return this.power()
  }

  private power(): Operand {
    const base = this.postfix()
    if (!this.consume("^")) return base
    const exponent = this.unary().value
    if (base.value === 0 && exponent < 0)
      throw new EvaluationError("divideByZero")
    return result(
      base.value ** exponent,
      exactPower(base.exact, exponent),
      base.preferExact
    )
  }

  private postfix(): Operand {
    let operand = this.atom()
    while (true) {
      if (this.consume("!")) {
        const value = factorial(operand.value)
        operand = result(
          value,
          Number.isSafeInteger(value) ? exactNumber(value) : undefined
        )
      } else if (this.consume("%")) {
        operand = {
          ...result(
            operand.value / 100,
            exactBinary("/", operand.exact, exactNumber(100))
          ),
          relativePercent: operand.plain,
        }
      } else return operand
    }
  }

  private args(): Operand[] {
    this.expect("(")
    const args = [this.sum()]
    while (this.consume(",")) args.push(this.sum())
    this.expect(")")
    return args
  }

  private calculus(name: CalculusFunction): Operand {
    this.expect("(")
    const { parts, end } = argumentTokens(this.tokens, this.index)
    this.index = end
    if (parts.length !== (name === "derivative" ? 2 : 3))
      throw new EvaluationError("syntax")
    const segments = parts.map((part): Token[] => [...part, { kind: "end" }])
    const at = (segment: number, x?: number) => {
      const options =
        x === undefined
          ? this.options
          : {
              ...this.options,
              variables: { ...this.options.variables, X: x },
            }
      return new Parser(segments[segment], options, this.budget).parse()
    }

    if (name === "integral")
      return result(integrate((x) => at(2, x).value, at(0).value, at(1).value))
    if (name === "derivative")
      return result(differentiate((x) => at(0, x).value, at(1).value))

    const lo = at(1).value
    const hi = at(2).value
    if (
      !Number.isSafeInteger(lo) ||
      !Number.isSafeInteger(hi) ||
      hi < lo ||
      hi - lo >= 1000
    ) {
      throw new EvaluationError("domain")
    }
    let total = result(0, exactNumber(0))
    for (let index = lo; index <= hi; index++)
      total = binary("+", total, at(0, index))
    return total
  }

  private apply(
    name: Exclude<FunctionName, CalculusFunction>,
    args: Operand[]
  ): Operand {
    const count =
      name === "mixed" || name === "dms"
        ? 3
        : ["logBase", "nthRoot", "nPr", "nCr", "Pol", "Rec", "RanInt"].includes(
              name
            )
          ? 2
          : 1
    if (args.length !== count) throw new EvaluationError("syntax")
    const [first, second, third] = args
    const a = first.value
    const b = second?.value
    const mode = this.options.angleMode

    switch (name) {
      case "sin":
      case "cos":
      case "tan":
        return trig(name, a, mode)
      case "asin":
      case "acos":
      case "atan":
        return result(convertAngle(Math[name](a), "RAD", mode))
      case "atanh":
        if (Math.abs(a) >= 1) throw new EvaluationError("domain")
        return result(Math.atanh(a))
      case "ln":
      case "log":
        if (a <= 0) throw new EvaluationError("domain")
        return result(name === "ln" ? Math.log(a) : Math.log10(a))
      case "logBase":
        if (a <= 0 || a === 1 || b <= 0) throw new EvaluationError("domain")
        return result(Math.log(b) / Math.log(a))
      case "nthRoot":
        if (
          a === 0 ||
          (b < 0 && (!Number.isInteger(a) || Math.abs(a % 2) !== 1))
        )
          throw new EvaluationError("domain")
        return a === 2
          ? root(second)
          : result(Math.sign(b) * Math.abs(b) ** (1 / a))
      case "sqrt":
        return root(first)
      case "abs":
        return a < 0
          ? result(-a, exactNegate(first.exact), first.preferExact)
          : first
      case "mixed":
        return binary(a < 0 ? "-" : "+", first, binary("/", second, third))
      case "dms": {
        if (b < 0 || b >= 60 || third.value < 0 || third.value >= 60)
          throw new EvaluationError("domain")
        const fraction = binary(
          "+",
          binary("/", second, result(60, exactNumber(60))),
          binary("/", third, result(3600, exactNumber(3600)))
        )
        return {
          ...binary(a < 0 ? "-" : "+", first, fraction),
          preferExact: false,
        }
      }
      case "nPr":
      case "nCr":
        return result(combinatorics(a, b, name === "nCr"))
      case "Pol":
      case "Rec": {
        const zeroNoise = (value: number, scale: number) =>
          Math.abs(value) < Math.abs(scale) * 1e-14 ? 0 : value
        this.coordinates =
          name === "Pol"
            ? {
                X: checked(Math.hypot(a, b)),
                Y: convertAngle(Math.atan2(b, a), "RAD", mode),
              }
            : {
                X: checked(zeroNoise(a * trig("cos", b, mode).value, a)),
                Y: checked(zeroNoise(a * trig("sin", b, mode).value, a)),
              }
        return result(this.coordinates.X)
      }
      case "RanInt":
        return result(randomInteger(a, b))
      case "Rnd":
        return result(
          this.options.roundDigits === undefined
            ? rounded(a, this.options.roundSignificant ?? 10)
            : Number(a.toFixed(this.options.roundDigits))
        )
      default:
        return result(Math[name](a))
    }
  }

  private atom(): Operand {
    const token = this.peek()
    if (token.kind === "end") throw new EvaluationError("syntax")
    this.index++
    switch (token.kind) {
      case "number":
        return {
          ...result(Number(token.text), exactDecimal(token.text)),
          plain: true,
        }
      case "π":
        return result(Math.PI, { ...exactNumber(1)!, symbol: "pi" }, true)
      case "e":
        return result(Math.E)
      case "Ans":
        return result(this.options.ans)
      case "variable": {
        const value =
          this.options.variables?.[token.name] ??
          (token.name === "M" ? this.options.memory : 0)
        return result(value, exactNumber(value))
      }
      case "(": {
        const operand = this.sum()
        this.expect(")")
        return result(operand.value, operand.exact, operand.preferExact)
      }
      case "function":
        return isCalculus(token.name)
          ? this.calculus(token.name)
          : this.apply(token.name, this.args())
      case "root":
        return root(this.atom())
      case "cubeRoot":
        return result(Math.cbrt(this.atom().value))
      default:
        throw new EvaluationError("syntax")
    }
  }
}

export function evaluate(
  expression: string,
  options: CalculatorOptions
): Evaluation {
  try {
    const parser = new Parser(tokenize(expression), options)
    const { value, exact, preferExact } = parser.parse()
    return {
      ok: true,
      value: rounded(value),
      exact,
      preferExact,
      coordinates: parser.coordinates,
    }
  } catch (error) {
    if (error instanceof EvaluationError)
      return { ok: false, error: error.code }
    throw error
  }
}

export type SolveResult =
  | { ok: true; value: number; residual: number }
  | { ok: false; error: "syntax" | "noSolution" }

export function solveEquation(
  expression: string,
  options: CalculatorOptions,
  start: number
): SolveResult {
  try {
    const tokens = tokenize(expression)
    const split = tokens.findIndex((token) => token.kind === "=")
    if (
      split < 1 ||
      split >= tokens.length - 2 ||
      tokens.slice(split + 1).some((token) => token.kind === "=")
    ) {
      return { ok: false, error: "syntax" }
    }
    const lhs: Token[] = [...tokens.slice(0, split), { kind: "end" }]
    const rhs = tokens.slice(split + 1)
    if (
      lhs.some(
        (token) => token.kind === "function" && token.name === "RanInt"
      ) ||
      rhs.some((token) => token.kind === "function" && token.name === "RanInt")
    ) {
      return { ok: false, error: "syntax" }
    }
    const budget = { remaining: 200_000 }
    const root = findRoot((X) => {
      try {
        const context = { ...options, variables: { ...options.variables, X } }
        const left = new Parser(lhs, context, budget).parse()
        const right = new Parser(rhs, context, budget).parse()
        return binary("-", left, right).value
      } catch (error) {
        if (error instanceof EvaluationError && error.code !== "syntax")
          return NaN
        throw error
      }
    }, start)
    return root
      ? { ok: true, value: rounded(root.x), residual: rounded(root.residual) }
      : { ok: false, error: "noSolution" }
  } catch (error) {
    if (error instanceof EvaluationError) return { ok: false, error: "syntax" }
    throw error
  }
}

function trimMantissa(value: string): string {
  return value.includes(".") ? value.replace(/\.?0+$/, "") : value
}

export function formatResult(value: number): string {
  const [mantissa, exponent] = value.toPrecision(12).split("e")
  return trimMantissa(mantissa) + (exponent === undefined ? "" : "e" + exponent)
}

export function formatDeviceNumber(
  value: number,
  settings: NumberSettings
): string {
  const magnitude = Math.abs(value)
  if (settings.format === "fix" && magnitude < 1e21)
    return value.toFixed(settings.digits)
  if (settings.format === "sci")
    return value.toExponential(settings.digits === 0 ? 9 : settings.digits - 1)
  const threshold = settings.format === "norm1" ? 1e-2 : 1e-9
  if (magnitude >= 1e10 || (magnitude > 0 && magnitude < threshold)) {
    const [mantissa, exponent] = value.toExponential(9).split("e")
    return trimMantissa(mantissa) + "e" + exponent
  }
  const decimalPlaces =
    value === 0 ? 0 : Math.max(0, 9 - Math.floor(Math.log10(magnitude)))
  return trimMantissa(value.toFixed(decimalPlaces))
}

export function engineeringNotation(
  value: number,
  steps = 0
): { coefficient: string; exponent: number } {
  const [mantissa, exponent] = value.toExponential(9).split("e")
  const initialExponent = Math.floor(Number(exponent) / 3) * 3
  const offset = steps * 3
  return {
    coefficient: formatResult(
      Number(mantissa) * 10 ** (Number(exponent) - initialExponent + offset)
    ),
    exponent: initialExponent - offset,
  }
}

export function formatDms(value: number): string {
  const totalSeconds = Math.round(Math.abs(value) * 3600 * 1e6) / 1e6
  const degrees = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = Math.round((totalSeconds % 60) * 1e6) / 1e6
  return `${value < 0 ? "−" : ""}${degrees}°${minutes}′${seconds}″`
}

export function updateVariable(
  variables: Variables,
  name: Variable,
  value: number
): Variables {
  return Number.isFinite(value) ? { ...variables, [name]: value } : variables
}

export function groupDigits(value: string): string {
  if (value.includes("e")) return value
  const [whole, decimals] = value.split(".")
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  return decimals === undefined ? grouped : grouped + "." + decimals
}

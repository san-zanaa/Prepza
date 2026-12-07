import {
  convertAngle,
  evaluate,
  formatDeviceNumber,
  type AngleMode,
  type CalculatorOptions,
  type NumberSettings,
} from "./scientific-calculator"
import {
  exactBinary,
  exactNegate,
  exactNumber,
  exactPower,
  exactRoot,
  exactValue,
  formatExact,
  isDisplayExact,
  type Exact,
} from "./scientific-exact"

export const modeNames = [
  "COMP",
  "CMPLX",
  "STAT",
  "BASE-N",
  "EQN",
  "MATRIX",
  "TABLE",
  "VECTOR",
] as const
export type Mode = (typeof modeNames)[number]
export type ModeError =
  "syntax" | "math" | "dimension" | "noSolution" | "infinite"
export class ModeFailure extends Error {
  constructor(readonly reason: ModeError) {
    super(reason)
  }
}
export function fail(reason: ModeError): never {
  throw new ModeFailure(reason)
}

export type Scalar = { n: number; exact?: Exact }
export type Complex = { re: Scalar; im: Scalar }
export type Matrix = Scalar[][]
export type Vector = Scalar[]
export const scalar = (n: number, exact?: Exact): Scalar => {
  n = exact ? exactValue(exact) : n
  if (!Number.isFinite(n)) fail("math")
  return { n: n || 0, exact }
}
export const real = (n: number): Scalar => scalar(n, exactNumber(n))
const zero = real(0)
const one = real(1)
export function readScalar(text: string, options: CalculatorOptions): Scalar {
  const value = evaluate(text || "0", options)
  if (!value.ok) fail(value.error === "syntax" ? "syntax" : "math")
  return scalar(value.value, value.exact)
}
export function arithmetic(
  op: "+" | "-" | "*" | "/",
  a: Scalar,
  b: Scalar
): Scalar {
  if (op === "/" && b.n === 0) fail("math")
  const numeric =
    op === "+"
      ? a.n + b.n
      : op === "-"
        ? a.n - b.n
        : op === "*"
          ? a.n * b.n
          : a.n / b.n
  return scalar(numeric, exactBinary(op, a.exact, b.exact))
}
const add = (a: Scalar, b: Scalar) => arithmetic("+", a, b)
const sub = (a: Scalar, b: Scalar) => arithmetic("-", a, b)
const mul = (a: Scalar, b: Scalar) => arithmetic("*", a, b)
const div = (a: Scalar, b: Scalar) => arithmetic("/", a, b)
const negate = (a: Scalar) => scalar(-a.n, exactNegate(a.exact))
const sq = (a: Scalar) => mul(a, a)
const root = (a: Scalar) => scalar(Math.sqrt(a.n), exactRoot(a.exact))
const complex = (re: Scalar, im = zero): Complex => ({ re, im })
const conjugate = (z: Complex) => complex(z.re, negate(z.im))
const magnitude = (z: Complex) => {
  const squared = z.re.n ** 2 + z.im.n ** 2
  return Number.isFinite(squared) && squared > 0
    ? root(add(sq(z.re), sq(z.im)))
    : scalar(Math.hypot(z.re.n, z.im.n))
}
const phase = (z: Complex, angle: AngleMode) =>
  convertAngle(Math.atan2(z.im.n, z.re.n), "RAD", angle)

export function formatScalar(
  value: Scalar,
  settings: NumberSettings,
  decimal = false
): string {
  if (!decimal && value.exact && isDisplayExact(value.exact)) {
    const { numerator, denominator } = formatExact(value.exact)
    return denominator ? numerator + "/" + denominator : numerator
  }
  return formatDeviceNumber(value.n, settings)
}

export function formatComplex(
  value: Complex,
  angle: AngleMode,
  settings: NumberSettings,
  polar = false,
  decimal = false
): string {
  const { re, im } = value
  const out = (v: Scalar) => formatScalar(v, settings, decimal)
  if (polar) return out(magnitude(value)) + "∠" + out(real(phase(value, angle)))
  if (!im.n) return out(re)
  const imaginary =
    Math.abs(im.n) === 1 ? "i" : out(im.n < 0 ? negate(im) : im) + "i"
  return (
    (re.n ? out(re) + (im.n < 0 ? "−" : "+") : im.n < 0 ? "−" : "") + imaginary
  )
}

function complexBinary(
  op: "+" | "-" | "*" | "/",
  a: Complex,
  b: Complex
): Complex {
  if (op === "+" || op === "-")
    return complex(arithmetic(op, a.re, b.re), arithmetic(op, a.im, b.im))
  if (op === "/") {
    const denominator = add(sq(b.re), sq(b.im))
    const product = complexBinary("*", a, conjugate(b))
    return complex(div(product.re, denominator), div(product.im, denominator))
  }
  return complex(
    sub(mul(a.re, b.re), mul(a.im, b.im)),
    add(mul(a.re, b.im), mul(a.im, b.re))
  )
}

function polar(radius: Scalar, theta: number, angle: AngleMode): Complex {
  if (radius.n < 0) fail("math")
  const radians = convertAngle(theta, angle, "RAD")
  const component = (factor: number) =>
    Math.abs(factor) < 1e-14
      ? zero
      : Math.abs(Math.abs(factor) - 1) < 1e-14
        ? factor < 0
          ? negate(radius)
          : radius
        : scalar(radius.n * factor)
  return complex(component(Math.cos(radians)), component(Math.sin(radians)))
}

function complexPower(z: Complex, exponent: Scalar): Complex {
  const power = exponent.n
  if (Number.isInteger(power) && Math.abs(power) <= 1024) {
    let factor = power < 0 ? complexBinary("/", complex(one), z) : z
    let result = complex(one)
    for (let p = Math.abs(power); p > 0; p = Math.floor(p / 2)) {
      if (p % 2) result = complexBinary("*", result, factor)
      if (p > 1) factor = complexBinary("*", factor, factor)
    }
    return result
  }
  if (!z.im.n && z.re.n >= 0)
    return complex(
      scalar(
        z.re.n ** power,
        power === 0.5 ? exactRoot(z.re.exact) : exactPower(z.re.exact, power)
      )
    )
  if (!z.im.n && power === 0.5) return complex(zero, root(negate(z.re)))
  return polar(scalar(magnitude(z).n ** power), phase(z, "RAD") * power, "RAD")
}

function shape(matrix: Matrix): [number, number] {
  return [matrix.length, matrix[0]?.length ?? 0]
}

export function identity(n: number): Matrix {
  if (!Number.isInteger(n) || n < 1 || n > 3) fail("dimension")
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? one : zero))
  )
}
export const transpose = (matrix: Matrix): Matrix =>
  matrix[0].map((_, j) => matrix.map((row) => row[j]))
export function determinant(matrix: Matrix): Scalar {
  const [rows, cols] = shape(matrix)
  if (rows !== cols) fail("dimension")
  if (rows === 1) return matrix[0][0]
  return matrix[0].reduce((total, value, i) => {
    const minor = matrix.slice(1).map((row) => row.filter((_, j) => j !== i))
    return add(total, mul(i % 2 ? negate(value) : value, determinant(minor)))
  }, zero)
}

function eliminate(coefficients: Matrix, augmentation: Matrix): Matrix {
  const n = coefficients.length
  const rows = coefficients.map((row, i) => [...row, ...augmentation[i]])
  let rank = 0
  const scale = Math.max(...coefficients.flat().map((v) => Math.abs(v.n)))
  const isZero = (v: Scalar) =>
    v.exact
      ? v.exact.coefficient.n === BigInt(0)
      : Math.abs(v.n) <= 1e-13 * scale
  for (let col = 0; col < n; col++) {
    let pivot = rank
    for (let i = rank + 1; i < n; i++)
      if (Math.abs(rows[i][col].n) > Math.abs(rows[pivot][col].n)) pivot = i
    if (isZero(rows[pivot][col])) continue
    ;[rows[rank], rows[pivot]] = [rows[pivot], rows[rank]]
    const value = rows[rank][col]
    rows[rank] = rows[rank].map((entry) => div(entry, value))
    for (let i = 0; i < n; i++) {
      if (i === rank || isZero(rows[i][col])) continue
      const factor = rows[i][col]
      rows[i] = rows[i].map((entry, j) =>
        sub(entry, mul(factor, rows[rank][j]))
      )
    }
    rank++
  }
  if (rank < n) {
    const contradiction = rows.some(
      (row) =>
        row.slice(0, n).every(isZero) &&
        row.slice(n).some((entry) => !isZero(entry))
    )
    fail(contradiction ? "noSolution" : "infinite")
  }
  return rows.map((row) => row.slice(n))
}

export function simultaneous(
  coefficients: Matrix,
  constants: Scalar[]
): Scalar[] {
  const [rows, cols] = shape(coefficients)
  if (rows !== cols || rows !== constants.length) fail("dimension")
  return eliminate(
    coefficients,
    constants.map((value) => [value])
  ).map(([value]) => value)
}

export function inverse(matrix: Matrix): Matrix {
  const [rows, cols] = shape(matrix)
  if (rows !== cols) fail("dimension")
  if (!determinant(matrix).n) fail("math")
  return eliminate(matrix, identity(rows))
}

export function dot(a: Vector, b: Vector): Scalar {
  if (a.length !== b.length) fail("dimension")
  return a.reduce((sum, value, i) => add(sum, mul(value, b[i])), zero)
}
export function cross(a: Vector, b: Vector): Vector {
  if (a.length !== b.length) fail("dimension")
  const [x, y, z = zero] = a
  const [u, v, w = zero] = b
  return [
    sub(mul(y, w), mul(z, v)),
    sub(mul(z, u), mul(x, w)),
    sub(mul(x, v), mul(y, u)),
  ]
}
export const length = (v: Vector) => root(dot(v, v))
export const unit = (v: Vector): Vector => {
  const norm = length(v)
  return v.map((entry) => div(entry, norm))
}
export function vectorAngle(a: Vector, b: Vector, angle: AngleMode): Scalar {
  const cosine = div(dot(a, b), mul(length(a), length(b))).n
  return scalar(
    convertAngle(Math.acos(Math.max(-1, Math.min(1, cosine))), "RAD", angle)
  )
}

type Value =
  | { type: "complex"; z: Complex }
  | { type: "matrix"; m: Matrix }
  | { type: "vector"; v: Vector }
const complexValue = (z: Complex): Value => ({ type: "complex", z })
const realValue = (s: Scalar): Value => complexValue(complex(s))
const matrixValue = (m: Matrix): Value => ({ type: "matrix", m })
const vectorValue = (v: Vector): Value => ({ type: "vector", v })

export function matrixMultiply(a: Matrix, b: Matrix): Matrix {
  if (a[0].length !== b.length) fail("dimension")
  const columns = transpose(b)
  return a.map((row) => columns.map((column) => dot(row, column)))
}

export type References = Partial<Record<string, Matrix | Vector>>
export type ModeValue = Value
const named = [
  "MatAns",
  "VctAns",
  "MatA",
  "MatB",
  "MatC",
  "VctA",
  "VctB",
  "VctC",
  "Identity",
  "Conjg",
  "Angle",
  "UnitV",
  "sqrt",
  "cbrt",
  "Ans",
  "Det",
  "Trn",
  "Dot",
  "Abs",
  "abs",
  "arg",
  "Re",
  "Im",
]

// Mode expressions use the same editor serialization as COMP and a typed value stack.
export function evaluateMode(
  expression: string,
  mode: "CMPLX" | "MATRIX" | "VECTOR",
  options: CalculatorOptions,
  refs: References = {},
  previous?: Value
): Value {
  const source = expression
    .replace(/[²³]/g, (value) => (value === "²" ? "^2" : "^3"))
    .replace(/[×÷−]/g, (ch) => (ch === "×" ? "*" : ch === "÷" ? "/" : "-"))
  if (!source.trim() || source.length > 512) fail("syntax")
  const tokens: string[] = []
  let balance = 0
  for (let i = 0; i < source.length;) {
    const rest = source.slice(i)
    if (/^\s/.test(rest)) {
      i++
      continue
    }
    const token =
      /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest)?.[0] ??
      named.find((name) => rest.startsWith(name)) ??
      rest[0]
    if (token === "(") balance++
    if (token === ")" && --balance < 0) fail("syntax")
    tokens.push(token)
    i += token.length
  }
  while (balance-- > 0) tokens.push(")")
  let index = 0
  const peek = () => tokens[index]
  const consume = (token: string) => peek() === token && Boolean(++index)
  const asComplex = (value: Value) =>
    value.type === "complex" ? value.z : fail("dimension")
  const asReal = (value: Value) => {
    const z = asComplex(value)
    return z.im.n ? fail("math") : z.re
  }
  const asMatrix = (value: Value) =>
    value.type === "matrix" ? value.m : fail("dimension")
  const asVector = (value: Value) =>
    value.type === "vector" ? value.v : fail("dimension")

  function operate(op: "+" | "-" | "*" | "/", a: Value, b: Value): Value {
    if (a.type === "complex" && b.type === "complex")
      return complexValue(complexBinary(op, a.z, b.z))
    if (a.type === "matrix" && b.type === "matrix") {
      if (op === "*") return matrixValue(matrixMultiply(a.m, b.m))
      if (op === "/" || shape(a.m).some((size, i) => size !== shape(b.m)[i]))
        fail("dimension")
      return matrixValue(
        a.m.map((row, i) => row.map((v, j) => arithmetic(op, v, b.m[i][j])))
      )
    }
    if (a.type === "vector" && b.type === "vector") {
      if (op === "*") return vectorValue(cross(a.v, b.v))
      if (op === "/" || a.v.length !== b.v.length) fail("dimension")
      return vectorValue(a.v.map((v, i) => arithmetic(op, v, b.v[i])))
    }
    if (op !== "*" && !(op === "/" && b.type === "complex")) fail("dimension")
    const factor = asReal(a.type === "complex" ? a : b)
    const item = a.type === "complex" ? b : a
    const scale = (v: Scalar) => arithmetic(op, v, factor)
    if (item.type === "matrix")
      return matrixValue(item.m.map((row) => row.map(scale)))
    if (item.type === "vector") return vectorValue(item.v.map(scale))
    return fail("dimension")
  }

  function sum(): Value {
    let left = product()
    while (peek() === "+" || peek() === "-")
      left = operate(tokens[index++] as "+" | "-", left, product())
    return left
  }

  function product(): Value {
    let left = unary()
    while (
      peek() &&
      peek() !== ")" &&
      peek() !== "," &&
      peek() !== "+" &&
      peek() !== "-"
    ) {
      const token = peek()
      if (token === "∠") {
        if (mode !== "CMPLX") fail("syntax")
        index++
        left = complexValue(
          polar(asReal(left), asReal(unary()).n, options.angleMode)
        )
      } else {
        const op =
          token === "*" || token === "/" ? (tokens[index++] as "*" | "/") : "*"
        left = operate(op, left, unary())
      }
    }
    return left
  }

  function unary(): Value {
    if (consume("-")) return operate("*", realValue(real(-1)), unary())
    if (consume("+")) return unary()
    const base = atom()
    if (!consume("^")) return base
    const exponent = asReal(unary())
    if (base.type === "complex")
      return complexValue(complexPower(base.z, exponent))
    const m = asMatrix(base)
    if (exponent.n === -1) return matrixValue(inverse(m))
    if (exponent.n !== 2 && exponent.n !== 3) fail("math")
    const square = matrixMultiply(m, m)
    return matrixValue(exponent.n === 2 ? square : matrixMultiply(square, m))
  }

  function atom(): Value {
    const token = tokens[index++]
    if (token === "(") {
      const result = sum()
      if (!consume(")")) fail("syntax")
      return result
    }
    if (token === "Ans") return previous ?? realValue(real(options.ans))
    if (token === "i" && mode === "CMPLX")
      return complexValue(complex(zero, one))
    if (token?.startsWith("Mat") || token?.startsWith("Vct")) {
      const stored = refs[token]
      if (!stored) fail("dimension")
      return token.startsWith("Mat") && mode === "MATRIX"
        ? matrixValue(stored as Matrix)
        : token.startsWith("Vct") && mode === "VECTOR"
          ? vectorValue(stored as Vector)
          : fail("syntax")
    }
    if (named.includes(token) || token === "√") {
      const parenthesis = consume("(")
      if (!parenthesis && token !== "√") fail("syntax")
      const operand = parenthesis ? sum() : atom()
      const second = parenthesis && consume(",") ? sum() : undefined
      if (parenthesis && !consume(")")) fail("syntax")
      if (token === "Dot" || token === "Angle") {
        if (!second) fail("syntax")
        const a = asVector(operand),
          b = asVector(second)
        return realValue(
          token === "Dot" ? dot(a, b) : vectorAngle(a, b, options.angleMode)
        )
      }
      if (second) fail("syntax")
      switch (token) {
        case "Det":
          return realValue(determinant(asMatrix(operand)))
        case "Trn":
          return matrixValue(transpose(asMatrix(operand)))
        case "Identity":
          return matrixValue(identity(asReal(operand).n))
        case "UnitV":
          return vectorValue(unit(asVector(operand)))
        case "Abs":
        case "abs":
          return realValue(
            operand.type === "vector"
              ? length(operand.v)
              : magnitude(asComplex(operand))
          )
        case "arg":
          return realValue(real(phase(asComplex(operand), options.angleMode)))
        case "Conjg":
          return complexValue(conjugate(asComplex(operand)))
        case "Re":
          return realValue(asComplex(operand).re)
        case "Im":
          return realValue(asComplex(operand).im)
        case "sqrt":
        case "√":
          return complexValue(complexPower(asComplex(operand), real(0.5)))
        case "cbrt":
          return realValue(scalar(Math.cbrt(asReal(operand).n)))
        default:
          return fail("syntax")
      }
    }
    if (!token || !/^(?:\d|\.\d|[A-FXYMπe]$)/.test(token)) fail("syntax")
    return realValue(readScalar(token, options))
  }

  const result = sum()
  if (index !== tokens.length) fail("syntax")
  return result
}

export function polynomial(coefficients: Scalar[]): Complex[] {
  const [a, b, c, d] = coefficients
  if (!a.n) fail("math")
  if (coefficients.length === 3) {
    const discriminant = sub(sq(b), mul(real(4), mul(a, c)))
    const denominator = mul(real(2), a)
    if (!discriminant.n) return [complex(div(negate(b), denominator))]
    if (discriminant.n < 0) {
      const center = div(negate(b), denominator)
      const imaginary = div(root(negate(discriminant)), denominator)
      return [complex(center, imaginary), complex(center, negate(imaginary))]
    }
    const delta = root(discriminant)
    const q = div(negate(add(b, b.n < 0 ? negate(delta) : delta)), real(2))
    const first = div(q, a)
    const second = q.n ? div(c, q) : div(sub(negate(b), delta), denominator)
    return [first, second]
      .sort((x, y) => y.n - x.n)
      .map((value) => complex(value))
  }
  if (coefficients.length !== 4) fail("dimension")
  const A = b.n / a.n,
    B = c.n / a.n,
    C = d.n / a.n
  const p = B - (A * A) / 3
  const q = (2 * A ** 3) / 27 - (A * B) / 3 + C
  const D = (q / 2) ** 2 + (p / 3) ** 3
  const tolerance =
    64 * Number.EPSILON * Math.max((q / 2) ** 2, Math.abs((p / 3) ** 3))
  const center = A / 3
  const polynomialAt = (x: number) => ((A + x) * x + B) * x + C
  function realRoot(x: number) {
    for (let denominator = 1; denominator <= 128; denominator++) {
      const numerator = Math.round(x * denominator)
      const value = numerator / denominator
      if (
        Math.abs(value - x) <= 1e-12 * Math.max(1, Math.abs(x)) &&
        Math.abs(polynomialAt(value)) <= 1e-12 * Math.max(1, Math.abs(C))
      ) {
        return complex(div(real(numerator), real(denominator)))
      }
    }
    return complex(scalar(x))
  }
  if (D < -tolerance) {
    const radius = 2 * Math.sqrt(-p / 3)
    const arg = Math.acos(
      Math.max(-1, Math.min(1, -q / (2 * Math.sqrt(-((p / 3) ** 3)))))
    )
    return [0, 1, 2]
      .map((i) => radius * Math.cos((arg + 2 * Math.PI * i) / 3) - center)
      .sort((x, y) => x - y)
      .map(realRoot)
  }
  if (Math.abs(D) <= tolerance) {
    const u = Math.cbrt(-q / 2)
    return u === 0
      ? [realRoot(-center)]
      : [realRoot(2 * u - center), realRoot(-u - center)].sort(
          (x, y) => x.re.n - y.re.n
        )
  }
  const u = Math.cbrt(-q / 2 - Math.sign(q || 1) * Math.sqrt(D))
  const v = u ? -p / (3 * u) : 0
  const r = u + v
  const imag = scalar((Math.sqrt(3) / 2) * Math.abs(u - v))
  const re = scalar(-r / 2 - center)
  return [realRoot(r - center), complex(re, imag), complex(re, negate(imag))]
}

import { evaluate, type CalculatorOptions } from "./scientific-calculator"
import {
  arithmetic,
  fail,
  polynomial,
  readScalar,
  real,
  scalar,
  simultaneous,
  type Scalar,
} from "./scientific-modes"
import { integrate } from "./scientific-numerics"

export const statTypes = [
  "1-VAR",
  "A+BX",
  "_+CX²",
  "ln X",
  "e^X",
  "A·B^X",
  "A·X^B",
  "1/X",
] as const
export type StatType = (typeof statTypes)[number]
export type StatRow = { x: Scalar; y?: Scalar; frequency: number }
export type StatMeasure = {
  group: "sum" | "var" | "minMax" | "reg"
  symbol: string
  value: Scalar
}
const add = (a: Scalar, b: Scalar) => arithmetic("+", a, b)
const mul = (a: Scalar, b: Scalar) => arithmetic("*", a, b)
const div = (a: Scalar, b: Scalar) => arithmetic("/", a, b)
const sq = (a: Scalar) => mul(a, a)

export function stats(rows: StatRow[], type: StatType) {
  const paired = type !== "1-VAR"
  const valid = rows.filter((row) => row.frequency > 0)
  const frequencies = valid.map((row) => row.frequency)
  if (
    !valid.length ||
    frequencies.some((f) => !Number.isSafeInteger(f)) ||
    (paired && valid.some((row) => !row.y))
  )
    fail("math")
  const n = real(frequencies.reduce((a, b) => a + b, 0))
  if (!Number.isSafeInteger(n.n)) fail("math")
  const xs = valid.map((row) => row.x)
  const ys = valid.map((row) => row.y ?? real(0))
  const sum = (values: Scalar[]) =>
    values.reduce(
      (total, value, i) => add(total, mul(value, real(frequencies[i]))),
      real(0)
    )
  const average = (values: Scalar[]) => div(sum(values), n)
  const xBar = average(xs),
    yBar = average(ys)
  const variance = (values: Scalar[], mean: Scalar, divisor: number) =>
    scalar(
      Math.sqrt(
        sum(values.map((value) => sq(arithmetic("-", value, mean)))).n / divisor
      )
    )
  const select = (values: Scalar[], max: boolean) =>
    values.reduce((a, b) => ((max ? a.n >= b.n : a.n <= b.n) ? a : b))
  const pair = (a: Scalar[], b: Scalar[]) =>
    a.map((value, i) => mul(value, b[i]))
  const squares = xs.map(sq)
  const measures: StatMeasure[] = []
  function group(group: StatMeasure["group"], entries: [string, Scalar][]) {
    for (const [symbol, value] of entries)
      measures.push({ group, symbol, value })
  }
  group("sum", [
    ["Σx", sum(xs)],
    ["Σx²", sum(squares)],
    ["Σx³", sum(pair(squares, xs))],
    ["Σx⁴", sum(squares.map(sq))],
  ])
  group("var", [
    ["n", n],
    ["x̄", xBar],
    ["σx", variance(xs, xBar, n.n)],
  ])
  if (n.n > 1) group("var", [["sx", variance(xs, xBar, n.n - 1)]])
  group("minMax", [
    ["minX", select(xs, false)],
    ["maxX", select(xs, true)],
  ])
  if (paired) {
    group("sum", [
      ["Σy", sum(ys)],
      ["Σy²", sum(ys.map(sq))],
      ["Σxy", sum(pair(xs, ys))],
      ["Σx²y", sum(pair(squares, ys))],
    ])
    group("var", [
      ["ȳ", yBar],
      ["σy", variance(ys, yBar, n.n)],
    ])
    if (n.n > 1) group("var", [["sy", variance(ys, yBar, n.n - 1)]])
    group("minMax", [
      ["minY", select(ys, false)],
      ["maxY", select(ys, true)],
    ])
  }
  return { measures, xs, ys, sum, average }
}

export function regression(rows: StatRow[], type: StatType) {
  if (type === "1-VAR") fail("math")
  const { xs, ys, sum, average } = stats(rows, type)
  if (type === "_+CX²") {
    const squares = xs.map(sq)
    const xy = (a: Scalar[], b: Scalar[]) => sum(a.map((v, i) => mul(v, b[i])))
    const n = sum(xs.map(() => real(1)))
    const x = sum(xs),
      x2 = sum(squares),
      x3 = xy(xs, squares),
      x4 = xy(squares, squares)
    const [A, B, C] = simultaneous(
      [
        [n, x, x2],
        [x, x2, x3],
        [x2, x3, x4],
      ],
      [sum(ys), xy(xs, ys), xy(squares, ys)]
    )
    const predict = (x: number) => scalar(A.n + x * (B.n + C.n * x))
    const mean = average(ys)
    const total = sum(ys.map((value) => sq(arithmetic("-", value, mean)))).n
    const unexplained = sum(
      ys.map((value, i) => sq(arithmetic("-", value, predict(xs[i].n))))
    ).n
    const r = total
      ? scalar(Math.sqrt(Math.max(0, 1 - unexplained / total)))
      : undefined
    return {
      A,
      B,
      C,
      r,
      predict,
      estimate: (y: number) => {
        const constant = scalar(A.n - y)
        if (!C.n) return div(scalar(-constant.n), B)
        const roots = polynomial([C, B, constant]).filter(
          (value) => !value.im.n
        )
        if (!roots.length) fail("math")
        return roots[0].re
      },
    }
  }

  const logX = type === "ln X" || type === "A·X^B"
  const logY = type === "e^X" || type === "A·B^X" || type === "A·X^B"
  const xTransform = (x: number) =>
    logX ? Math.log(x) : type === "1/X" ? 1 / x : x
  const xInverse = (x: number) =>
    logX ? Math.exp(x) : type === "1/X" ? 1 / x : x
  const x = xs.map((v) =>
    logX || type === "1/X" ? scalar(xTransform(v.n)) : v
  )
  const y = ys.map((v) => (logY ? scalar(Math.log(v.n)) : v))
  const xBar = average(x),
    yBar = average(y)
  const dx = x.map((v) => arithmetic("-", v, xBar))
  const dy = y.map((v) => arithmetic("-", v, yBar))
  const xx = sum(dx.map(sq)),
    yy = sum(dy.map(sq))
  const xy = sum(dx.map((v, i) => mul(v, dy[i])))
  const slope = div(xy, xx)
  const intercept = arithmetic("-", yBar, mul(slope, xBar))
  const r =
    yy.n === 0
      ? undefined
      : scalar(Math.max(-1, Math.min(1, xy.n / Math.sqrt(xx.n * yy.n))))
  return {
    A: logY ? scalar(Math.exp(intercept.n)) : intercept,
    B: type === "A·B^X" ? scalar(Math.exp(slope.n)) : slope,
    r,
    predict: (value: number) => {
      const result = intercept.n + slope.n * xTransform(value)
      return scalar(logY ? Math.exp(result) : result)
    },
    estimate: (value: number) =>
      scalar(
        xInverse(((logY ? Math.log(value) : value) - intercept.n) / slope.n)
      ),
  }
}

export function normal(kind: "P" | "Q" | "R" | "t", value: number): Scalar {
  const density = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)
  const area = (t: number) =>
    t >= 10 ? 0.5 : t <= -10 ? -0.5 : integrate(density, 0, t)
  if (kind === "Q") return scalar(area(value))
  if (kind === "P") return scalar(0.5 + area(value))
  if (kind === "R") return scalar(0.5 - area(value))
  if (value <= 0 || value >= 1) fail("math")
  if (value === 0.5) return real(0)
  let lo = -10,
    hi = 10
  for (let i = 0; i < 55; i++) {
    const mid = (lo + hi) / 2
    if (0.5 + area(mid) < value) lo = mid
    else hi = mid
  }
  return scalar((lo + hi) / 2)
}

export function table(
  f: string,
  g: string,
  start: number,
  end: number,
  step: number,
  options: CalculatorOptions
) {
  if (
    !f.trim() ||
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    !Number.isFinite(step) ||
    step === 0 ||
    (end - start) / step < 0
  )
    fail("math")
  const count = Math.floor((end - start) / step + 1e-10) + 1
  if (!Number.isSafeInteger(count) || count > (g.trim() ? 20 : 30)) fail("math")
  return Array.from({ length: count }, (_, i) => {
    const X = Number((start + step * i).toPrecision(14))
    const apply = (expression: string) => {
      const value = evaluate(expression, {
        ...options,
        variables: { ...options.variables, X },
      })
      return value.ok ? scalar(value.value, value.exact) : null
    }
    return { X, f: apply(f), g: g.trim() ? apply(g) : undefined }
  })
}

export type CalculatorData = {
  stat: { type: StatType; rows: string[][] }
  matrices: Record<"A" | "B" | "C", string[][]>
  vectors: Record<"A" | "B" | "C", string[]>
}
export const defaultData: CalculatorData = {
  stat: { type: "1-VAR", rows: [] },
  matrices: { A: [], B: [], C: [] },
  vectors: { A: [], B: [], C: [] },
}
export function readData(raw: string | null): CalculatorData {
  try {
    const value = JSON.parse(raw ?? "{}")
    const validRow = (row: unknown, size: number): row is string[] =>
      Array.isArray(row) &&
      row.length <= size &&
      row.every((cell) => typeof cell === "string" && cell.length <= 80)
    const matrix = (x: unknown): string[][] =>
      Array.isArray(x) &&
      x.length <= 3 &&
      x.every((row) => validRow(row, 3)) &&
      x.every((row) => row.length > 0 && row.length === x[0].length)
        ? x
        : []
    const vector = (x: unknown): string[] =>
      validRow(x, 3) && x.length >= 2 ? x : []
    return {
      stat: {
        type: statTypes.includes(value?.stat?.type) ? value.stat.type : "1-VAR",
        rows:
          Array.isArray(value?.stat?.rows) &&
          value.stat.rows.length <= 40 &&
          value.stat.rows.every((row: unknown) => validRow(row, 3))
            ? value.stat.rows
            : [],
      },
      matrices: {
        A: matrix(value?.matrices?.A),
        B: matrix(value?.matrices?.B),
        C: matrix(value?.matrices?.C),
      },
      vectors: {
        A: vector(value?.vectors?.A),
        B: vector(value?.vectors?.B),
        C: vector(value?.vectors?.C),
      },
    }
  } catch {
    return defaultData
  }
}

export function statRows(
  data: CalculatorData["stat"],
  frequency: boolean,
  options: CalculatorOptions
): StatRow[] {
  return data.rows
    .filter(
      (row) => row[0]?.trim() && (data.type === "1-VAR" || row[1]?.trim())
    )
    .map((row) => {
      const count = frequency ? readScalar(row[2] || "1", options).n : 1
      if (!Number.isSafeInteger(count) || count < 0) fail("math")
      return {
        x: readScalar(row[0], options),
        y: data.type === "1-VAR" ? undefined : readScalar(row[1], options),
        frequency: count,
      }
    })
}

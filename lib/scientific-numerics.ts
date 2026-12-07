type Sample = (x: number) => number

// Positive abscissas and weights for the embedded 7/15 Gauss–Kronrod rule.
const nodes = [
  0.9914553711208126, 0.9491079123427585, 0.8648644233597691,
  0.7415311855993945, 0.5860872354676911, 0.4058451513773972,
  0.2077849550078985,
]
const kronrod = [
  0.02293532201052922, 0.06309209262997855, 0.1047900103222502,
  0.1406532597155259, 0.1690047266392679, 0.1903505780647854,
  0.2044329400752989, 0.2094821410847278,
]
const gauss = [
  0.1294849661688697, 0.2797053914892767, 0.3818300505051189,
  0.4179591836734694,
]

export function integrate(
  sample: Sample,
  lower: number,
  upper: number
): number {
  if (lower === upper) return 0
  if (lower > upper) return -integrate(sample, upper, lower)
  if (!Number.isFinite(sample(lower)) || !Number.isFinite(sample(upper)))
    return NaN
  let intervals = 0
  let absoluteEstimate = 0
  function subdivide(a: number, b: number, remaining: number): number {
    if (++intervals > 2048) return NaN
    const width = (b - a) / 2
    const center = a + width
    const midpoint = sample(center)
    let estimate = midpoint * kronrod[7]
    let embedded = midpoint * gauss[3]
    let magnitude = Math.abs(midpoint) * kronrod[7]
    for (let i = 0; i < nodes.length; i++) {
      const offset = width * nodes[i]
      const left = sample(center - offset)
      const right = sample(center + offset)
      const pair = left + right
      estimate += pair * kronrod[i]
      magnitude += (Math.abs(left) + Math.abs(right)) * kronrod[i]
      if (i % 2 === 1) embedded += pair * gauss[(i - 1) / 2]
    }
    const value = estimate * width
    if (!Number.isFinite(value)) return NaN
    if (
      Math.abs((estimate - embedded) * width) <=
      Math.max(16 * Number.EPSILON * magnitude * width, 1e-10 * Math.abs(value))
    ) {
      absoluteEstimate += magnitude * width
      return value
    }
    if (remaining === 0 || center === a || center === b) return NaN
    const left = subdivide(a, center, remaining - 1)
    return Number.isFinite(left)
      ? left + subdivide(center, b, remaining - 1)
      : NaN
  }
  const value = subdivide(lower, upper, 22)
  return Math.abs(value) <= 16 * Number.EPSILON * absoluteEstimate ? 0 : value
}

export function differentiate(sample: Sample, point: number): number {
  const center = sample(point)
  const ratio = 1.4
  let step = Math.max(1, Math.abs(point)) * 0.01
  let previous: number[] = []
  let best = NaN
  let error = Infinity
  let convergedSides = false

  for (let i = 0; i < 12; i++, step /= ratio) {
    const plus = sample(point + step)
    const minus = sample(point - step)
    if (![center, plus, minus].every(Number.isFinite)) return NaN
    const right = (plus - center) / step
    const left = (center - minus) / step
    convergedSides ||=
      Math.abs(right - left) <
      0.004 * Math.max(1, Math.abs(right), Math.abs(left))
    const row = [(plus - minus) / (2 * step)]
    for (let j = 1; j <= i; j++) {
      const factor = ratio ** (2 * j)
      row[j] = (factor * row[j - 1] - previous[j - 1]) / (factor - 1)
      const difference = Math.max(
        Math.abs(row[j] - row[j - 1]),
        Math.abs(row[j] - previous[j - 1])
      )
      if (difference < error) {
        error = difference
        best = row[j]
      }
    }
    previous = row
  }
  return convergedSides && error <= 1e-7 * Math.max(1, Math.abs(best))
    ? best
    : NaN
}

export type Root = { x: number; residual: number }

export function findRoot(sample: Sample, start: number): Root | null {
  const threshold = 1e-11
  const solved = (x: number, residual: number) =>
    Number.isFinite(residual) && Math.abs(residual) <= threshold
      ? { x, residual }
      : null
  let x = start
  for (let i = 0; i < 45; i++) {
    const residual = sample(x)
    if (i === 0 && residual === 0) return { x, residual }
    const step = Math.cbrt(Number.EPSILON) * Math.max(1, Math.abs(x))
    const derivative = (sample(x + step) - sample(x - step)) / (2 * step)
    if (!Number.isFinite(derivative) || derivative === 0) break
    const correction = residual / derivative
    const root = solved(x, residual)
    if (root && Math.abs(correction) <= threshold * Math.max(1, Math.abs(x)))
      return root
    const next = x - correction
    if (!Number.isFinite(next) || next === x) break
    x = next
  }

  function bisect(a: number, b: number, fa: number): Root | null {
    for (let i = 0; i < 100; i++) {
      const mid = a + (b - a) / 2
      const fm = sample(mid)
      const root = solved(mid, fm)
      if (root) return root
      if (!Number.isFinite(fm) || mid === a || mid === b) return null
      if (Math.sign(fm) === Math.sign(fa)) {
        a = mid
        fa = fm
      } else b = mid
    }
    return null
  }

  let left = start
  let right = start
  let fl = sample(left)
  let fr = fl
  for (
    let step = Math.max(0.01, Math.abs(start) * 0.01), i = 0;
    i < 80;
    i++, step *= 1.5
  ) {
    const a = start - step
    const b = start + step
    const fa = sample(a)
    const fb = sample(b)
    // Require a finite crossing or an isolated exact zero before accepting a scan point.
    if (
      fa === 0 &&
      Number.isFinite(fl) &&
      fl !== 0 &&
      sample(a - step / 100) !== 0
    )
      return { x: a, residual: 0 }
    if (
      fb === 0 &&
      Number.isFinite(fr) &&
      fr !== 0 &&
      sample(b + step / 100) !== 0
    )
      return { x: b, residual: 0 }
    if (
      Number.isFinite(fa) &&
      Number.isFinite(fl) &&
      fa !== 0 &&
      fl !== 0 &&
      Math.sign(fa) !== Math.sign(fl)
    ) {
      const root = bisect(a, left, fa)
      if (root) return root
    }
    if (
      Number.isFinite(fr) &&
      Number.isFinite(fb) &&
      fr !== 0 &&
      fb !== 0 &&
      Math.sign(fr) !== Math.sign(fb)
    ) {
      const root = bisect(right, b, fr)
      if (root) return root
    }
    left = a
    fl = fa
    right = b
    fr = fb
  }
  return null
}

export function randomDecimal(random = Math.random): number {
  return Math.floor(random() * 1000) / 1000
}

export function randomInteger(
  lower: number,
  upper: number,
  random = Math.random
): number {
  const count = upper - lower + 1
  if (
    !Number.isSafeInteger(lower) ||
    !Number.isSafeInteger(upper) ||
    lower > upper ||
    !Number.isSafeInteger(count)
  )
    return NaN
  return lower + Math.floor(random() * count)
}

export const TEST_DURATION_MS = 60_000
export const TEST_DURATION_SECONDS = TEST_DURATION_MS / 1000

export const performanceLevels = [
  { level: "beginner", minimum: 0 },
  { level: "improving", minimum: 20 },
  { level: "intermediate", minimum: 35 },
  { level: "advanced", minimum: 50 },
  { level: "expert", minimum: 70 },
] as const

export function getElapsed(start: number, now: number, durationMs = TEST_DURATION_MS) {
  return Math.min(durationMs, Math.max(0, now - start))
}

export function getSecondsRemaining(elapsed: number, durationMs = TEST_DURATION_MS) {
  return Math.ceil(
    (durationMs - Math.min(durationMs, Math.max(0, elapsed))) / 1000
  )
}

export function scoreCharacters(passage: string, typed: string) {
  let correct = 0
  const characters = Array.from(typed)
  const expected = Array.from(passage)
  // Score only the characters currently present, at their original positions.
  // Deleting a mismatch removes it from both the incorrect and total counts.
  for (let index = 0; index < characters.length; index += 1) {
    if (characters[index] === expected[index]) correct += 1
  }
  return {
    correct,
    incorrect: characters.length - correct,
    total: characters.length,
  }
}

export function getWpm(correct: number, elapsed: number, durationMs = TEST_DURATION_MS) {
  if (!Number.isFinite(elapsed) || elapsed <= 0) return 0
  return correct / 5 / (Math.min(elapsed, durationMs) / 60_000)
}

export function getRawWpm(total: number, elapsed: number, durationMs = TEST_DURATION_MS) {
  if (!Number.isFinite(elapsed) || elapsed <= 0) return 0
  return total / 5 / (Math.min(elapsed, durationMs) / 60_000)
}

export function getAccuracy(correct: number, total: number) {
  return total > 0 ? (correct / total) * 100 : 100
}

export function classifyWpm(wpm: number) {
  return (
    performanceLevels.findLast(({ minimum }) => wpm >= minimum)?.level ??
    "beginner"
  )
}

/** Accept one printable character at the end, or a deletion from the end. */
export function validTypingEdit(
  previous: string,
  next: string,
  length: number
) {
  if (next.length < previous.length) return previous.startsWith(next)
  const addition = next.slice(previous.length)
  return (
    next.startsWith(previous) &&
    /^[^\p{C}\p{Zl}\p{Zp}]$/u.test(addition) &&
    Array.from(next).length <= length
  )
}

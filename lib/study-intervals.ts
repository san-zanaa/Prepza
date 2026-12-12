export type StudyInterval = { startedAt: number; endedAt: number }

function merge(intervals: StudyInterval[]) {
  const sorted = intervals
    .filter(({ startedAt, endedAt }) => endedAt > startedAt)
    .sort((left, right) => left.startedAt - right.startedAt)
  const merged: StudyInterval[] = []

  for (const interval of sorted) {
    const previous = merged.at(-1)
    if (!previous || interval.startedAt > previous.endedAt) {
      merged.push({ ...interval })
    } else {
      previous.endedAt = Math.max(previous.endedAt, interval.endedAt)
    }
  }

  return merged
}

export function subtractIntervals(
  source: StudyInterval[],
  excluded: StudyInterval[]
) {
  const exclusions = merge(excluded)
  const result: StudyInterval[] = []

  for (const interval of source) {
    let cursor = interval.startedAt
    for (const exclusion of exclusions) {
      if (exclusion.endedAt <= cursor) continue
      if (exclusion.startedAt >= interval.endedAt) break
      if (exclusion.startedAt > cursor) {
        result.push({
          startedAt: cursor,
          endedAt: Math.min(exclusion.startedAt, interval.endedAt),
        })
      }
      cursor = Math.max(cursor, exclusion.endedAt)
      if (cursor >= interval.endedAt) break
    }
    if (cursor < interval.endedAt) {
      result.push({ startedAt: cursor, endedAt: interval.endedAt })
    }
  }

  return result
}

export function intervalSeconds(intervals: StudyInterval[]) {
  return intervals.reduce(
    (total, interval) =>
      total + Math.floor((interval.endedAt - interval.startedAt) / 1000),
    0
  )
}

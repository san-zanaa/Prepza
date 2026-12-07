const minuteMs = 60_000
const hourMs = 60 * minuteMs
const dayMs = 24 * hourMs

export type AgeDifference = {
  years: number
  months: number
  days: number
  hours: number
  minutes: number
  totalYears: number
  totalMonths: number
  totalDays: number
  totalHours: number
  totalMinutes: number
}

export type DateError =
  "required" | "invalidDate" | "invalidTime" | "yearRange" | "afterTarget"
export type DateValidation =
  { ok: true; value: Date } | { ok: false; error: DateError }

export function parseWallClock(
  date: string,
  time: string,
  currentYear: number
): DateValidation {
  if (!date) return { ok: false, error: "required" }
  const parts = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(date)
  if (!parts) return { ok: false, error: "invalidDate" }
  const [, yearText, monthText, dayText] = parts
  const year = Number(yearText)
  const month = Number(monthText) - 1
  const day = Number(dayText)
  if (year < 1900 || year > currentYear)
    return { ok: false, error: "yearRange" }

  const clock = /^(\d{2}):(\d{2})$/.exec(time || "00:00")
  if (!clock || Number(clock[1]) > 23 || Number(clock[2]) > 59) {
    return { ok: false, error: "invalidTime" }
  }

  const value = new Date(
    Date.UTC(year, month, day, Number(clock[1]), Number(clock[2]))
  )
  if (value.getUTCMonth() !== month || value.getUTCDate() !== day) {
    return { ok: false, error: "invalidDate" }
  }
  return { ok: true, value }
}

export function localWallClock(now: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

export function validateBirthDate(birth: Date, target: Date): DateValidation {
  return birth > target
    ? { ok: false, error: "afterTarget" }
    : { ok: true, value: birth }
}

function addMonths(start: Date, months: number): number {
  const month = start.getUTCMonth() + months
  const year = start.getUTCFullYear()
  const maxDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return Date.UTC(
    year,
    month,
    Math.min(start.getUTCDate(), maxDay),
    start.getUTCHours(),
    start.getUTCMinutes(),
    start.getUTCSeconds(),
    start.getUTCMilliseconds()
  )
}

/** Inputs are ordered UTC representations of wall-clock times. */
export function diffBetween(start: Date, end: Date): AgeDifference {
  let totalMonths =
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    end.getUTCMonth() -
    start.getUTCMonth()
  let anchor = addMonths(start, totalMonths)
  if (anchor > end.getTime()) anchor = addMonths(start, --totalMonths)

  const remainder = end.getTime() - anchor
  const elapsed = end.getTime() - start.getTime()
  const totalYears = Math.floor(totalMonths / 12)
  return {
    years: totalYears,
    months: totalMonths % 12,
    days: Math.floor(remainder / dayMs),
    hours: Math.floor((remainder % dayMs) / hourMs),
    minutes: Math.floor((remainder % hourMs) / minuteMs),
    totalYears,
    totalMonths,
    totalDays: Math.floor(elapsed / dayMs),
    totalHours: Math.floor(elapsed / hourMs),
    totalMinutes: Math.floor(elapsed / minuteMs),
  }
}

export function compareBirthDates(first: Date, second: Date) {
  const older = first < second ? "first" : first > second ? "second" : null
  return {
    older,
    difference:
      older === "second"
        ? diffBetween(second, first)
        : diffBetween(first, second),
  } as const
}

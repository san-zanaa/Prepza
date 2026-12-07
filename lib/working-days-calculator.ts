const dayMs = 86400000
export type Holiday = { date: string; name: string }
export type DayInput = { start: string; end: string; includeStart: boolean; includeEnd: boolean; offDays: number[]; holidays: Holiday[] }
export type MonthRow = { key: string; working: number; weekend: number; holidays: number; total: number }
export type DayResult = { swapped: boolean; working: number; weekend: number; holidays: number; total: number; weekdayCounts: number[]; months: MonthRow[] }

export function parseDate(text: string): number | null {
  const normalized = text.replace(/[০-৯]/g, digit => String(digit.charCodeAt(0) - 0x09e6))
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(normalized)
  if (!match) return null
  const day = Number(match[1]), month = Number(match[2]), year = Number(match[3])
  if (year < 1900 || year > 2100) return null
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? date.getTime() / dayMs : null
}

export function countDays(input: DayInput): DayResult | { error: "date" | "range" | "week" | "holidays" } {
  const a = parseDate(input.start), b = parseDate(input.end)
  if (a === null || b === null) return { error: "date" }
  if (input.offDays.length >= 7) return { error: "week" }
  if (input.holidays.length > 100) return { error: "holidays" }
  const swapped = a > b
  const low = Math.min(a, b), high = Math.max(a, b)
  const startDate = new Date(low * dayMs), endDate = new Date(high * dayMs)
  const yearLimit = new Date(Date.UTC(startDate.getUTCFullYear() + 20, startDate.getUTCMonth(), startDate.getUTCDate()))
  if (endDate > yearLimit) return { error: "range" }
  const holidayDays = new Set(input.holidays.map(holiday => parseDate(holiday.date)).filter((day): day is number => day !== null))
  const result: DayResult = { swapped, working: 0, weekend: 0, holidays: 0, total: 0, weekdayCounts: Array(7).fill(0), months: [] }
  const first = low + Number(!input.includeStart)
  const last = high - Number(!input.includeEnd)
  for (let day = first; day <= last; day++) {
    const date = new Date(day * dayMs), weekday = date.getUTCDay()
    const key = date.toISOString().slice(0, 7)
    let row = result.months.at(-1)
    if (!row || row.key !== key) { row = { key, working: 0, weekend: 0, holidays: 0, total: 0 }; result.months.push(row) }
    const category = input.offDays.includes(weekday) ? "weekend" : holidayDays.has(day) ? "holidays" : "working"
    result[category]++; row[category]++; result.total++; row.total++; result.weekdayCounts[weekday]++
  }
  return result
}

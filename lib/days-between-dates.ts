import { parseDate } from "./working-days-calculator"

export function displayDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value
}

export function daysBetween(start: string, end: string): number | null {
  const first = parseDate(displayDate(start))
  const last = parseDate(displayDate(end))
  return first === null || last === null ? null : Math.abs(last - first)
}

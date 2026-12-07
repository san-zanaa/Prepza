import { displayDate } from "./days-between-dates"
import { parseDate } from "./working-days-calculator"

export function targetTimestamp(date: string, time: string): number | null {
  if (parseDate(displayDate(date)) === null || !/^\d{2}:\d{2}$/.test(time))
    return null
  const [hour, minute] = time.split(":").map(Number)
  if (hour > 23 || minute > 59) return null
  const [day, month, year] = displayDate(date).split("/").map(Number)
  const local = new Date(year, month - 1, day, hour, minute)
  if (
    local.getFullYear() !== year ||
    local.getMonth() !== month - 1 ||
    local.getDate() !== day ||
    local.getHours() !== hour ||
    local.getMinutes() !== minute
  )
    return null
  return local.getTime()
}

export function countdownParts(target: number, now: number) {
  const seconds = Math.max(0, Math.ceil((target - now) / 1000))
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  }
}

"use client"

import { useState, useSyncExternalStore } from "react"
import { CalendarCheck } from "lucide-react"
import {
  CalcShell,
  SegmentedControl,
} from "@/components/tools/calc-kit/CalcShell"
import { DateField } from "@/components/tools/calc-kit/DateField"
import { InputCard } from "@/components/tools/calc-kit/InputCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StepsPanel } from "@/components/tools/calc-kit/StepsPanel"
import { ResultCard } from "@/components/tools/calc-kit/ResultCard"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import { localizeNumber } from "@/data/translations"
import {
  countDays,
  parseDate,
  type Holiday,
} from "@/lib/working-days-calculator"

type Mode = "working" | "business"
const tool = getTool("working-days-calculator")
const options = {
  working: [
    { id: "friSat", days: [5, 6] },
    { id: "satSun", days: [0, 6] },
    { id: "friday", days: [5] },
    { id: "custom", days: [] },
  ],
  business: [
    { id: "sunThu", days: [0, 1, 2, 3, 4] },
    { id: "monFri", days: [1, 2, 3, 4, 5] },
    { id: "satThu", days: [0, 1, 2, 3, 4, 6] },
    { id: "monSat", days: [1, 2, 3, 4, 5, 6] },
    { id: "custom", days: [] },
  ],
} as const

function displayDate(value: string) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return parts ? `${parts[3]}/${parts[2]}/${parts[1]}` : value
}

const storageKey = "prepza.workingDays"
type Preferences = {
  mode: Mode
  includeStart: boolean
  includeEnd: boolean
  weekend: number[]
  workweek: number[]
  weekendPreset: string
  workweekPreset: string
  holidays: Holiday[]
}
const defaults: Preferences = {
  mode: "working",
  includeStart: true,
  includeEnd: true,
  weekend: [5, 6],
  workweek: [0, 1, 2, 3, 4],
  weekendPreset: "friSat",
  workweekPreset: "sunThu",
  holidays: [],
}
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener)
  return () => window.removeEventListener("storage", listener)
}
function snapshot() {
  try {
    return localStorage.getItem(storageKey)
  } catch {
    return null
  }
}
function readPreferences(raw: string | null): Preferences {
  try {
    const value = JSON.parse(raw ?? "null")
    const validDays = (days: unknown): days is number[] =>
      Array.isArray(days) &&
      days.every((day) => Number.isInteger(day) && day >= 0 && day <= 6) &&
      new Set(days).size === days.length
    if (
      !value ||
      !["working", "business"].includes(value.mode) ||
      typeof value.includeStart !== "boolean" ||
      typeof value.includeEnd !== "boolean" ||
      !validDays(value.weekend) ||
      !validDays(value.workweek) ||
      !options.working.some((option) => option.id === value.weekendPreset) ||
      !options.business.some((option) => option.id === value.workweekPreset) ||
      !Array.isArray(value.holidays) ||
      value.holidays.length > 100 ||
      !value.holidays.every(
        (holiday: Holiday) =>
          holiday &&
          typeof holiday.date === "string" &&
          parseDate(holiday.date) !== null &&
          typeof holiday.name === "string" &&
          holiday.name.length <= 40
      ) ||
      new Set(value.holidays.map((holiday: Holiday) => parseDate(holiday.date)))
        .size !== value.holidays.length
    )
      return defaults
    for (const [preset, days, group] of [
      [value.weekendPreset, value.weekend, options.working],
      [value.workweekPreset, value.workweek, options.business],
    ] as const) {
      const option = group.find((item) => item.id === preset)
      if (
        !option ||
        (preset !== "custom" &&
          (option.days.length !== days.length ||
            option.days.some((day) => !days.includes(day))))
      )
        return defaults
    }
    return value
  } catch {
    return defaults
  }
}

export function WorkingDaysTool() {
  const { t, language } = useTranslations()
  const stored = useSyncExternalStore(subscribe, snapshot, () => null)
  const [local, setLocal] = useState<Preferences | null>(null)
  const preferences = local ?? readPreferences(stored)
  const {
    mode,
    includeStart,
    includeEnd,
    weekend,
    workweek,
    weekendPreset,
    workweekPreset,
    holidays,
  } = preferences
  function update(change: Partial<Preferences>) {
    const next = { ...preferences, ...change }
    setLocal(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {}
  }
  const setMode = (value: Mode) => update({ mode: value })
  const setIncludeStart = (value: boolean) => update({ includeStart: value })
  const setIncludeEnd = (value: boolean) => update({ includeEnd: value })
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")
  const [holidayDate, setHolidayDate] = useState("")
  const [holidayName, setHolidayName] = useState("")
  const [holidayError, setHolidayError] = useState<
    "duplicate" | "holidayLimit" | "invalidDate" | null
  >(null)
  const selected = mode === "working" ? weekend : workweek
  const preset = mode === "working" ? weekendPreset : workweekPreset
  const days = Array.from({ length: 7 }, (_, index) => index)
  const offDays =
    mode === "working" ? weekend : days.filter((day) => !workweek.includes(day))
  const startDate = displayDate(start),
    endDate = displayDate(end)
  const startInvalid = startDate.length === 10 && parseDate(startDate) === null
  const endInvalid = endDate.length === 10 && parseDate(endDate) === null
  const complete = parseDate(startDate) !== null && parseDate(endDate) !== null
  const outcome = complete
    ? countDays({
        start: startDate,
        end: endDate,
        includeStart,
        includeEnd,
        offDays,
        holidays: mode === "working" ? holidays : [],
      })
    : null
  const result = outcome && !("error" in outcome) ? outcome : null
  const error =
    outcome && "error" in outcome
      ? t(
          outcome.error === "week"
            ? mode === "working"
              ? "working.weekError"
              : "working.businessError"
            : "working.range"
        )
      : undefined
  const number = (value: number) => localizeNumber(value, language)
  const label = t(mode === "working" ? "working.working" : "working.business")
  const summary = result
    ? `${label}: ${number(result.working)}\n${t("working.total")}: ${number(result.total)}\n${t(mode === "working" ? "working.weekend" : "working.nonBusiness")}: ${number(result.weekend)}`
    : ""
  const weekday = (day: number) =>
    new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en", {
      weekday: "short",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2024, 0, 7 + day)))
  const sortedHolidays = [...holidays].sort(
    (a, b) => parseDate(a.date)! - parseDate(b.date)!
  )
  const startDay = parseDate(startDate),
    endDay = parseDate(endDate)
  function reset() {
    setLocal(defaults)
    try {
      localStorage.removeItem(storageKey)
    } catch {}
    setStart("")
    setEnd("")
    setHolidayDate("")
    setHolidayName("")
    setHolidayError(null)
  }
  function choose(id: string) {
    const item = options[mode].find((option) => option.id === id)
    if (!item) return
    if (mode === "working")
      update({
        weekendPreset: id,
        weekend: id === "custom" ? weekend : [...item.days],
      })
    else
      update({
        workweekPreset: id,
        workweek: id === "custom" ? workweek : [...item.days],
      })
  }
  function toggle(day: number) {
    const next = selected.includes(day)
      ? selected.filter((value) => value !== day)
      : [...selected, day]
    if (mode === "working") update({ weekend: next, weekendPreset: "custom" })
    else update({ workweek: next, workweekPreset: "custom" })
  }
  function addHoliday() {
    const date = displayDate(holidayDate),
      day = parseDate(date)
    if (day === null) {
      setHolidayError("invalidDate")
      return
    }
    if (holidays.some((holiday) => parseDate(holiday.date) === day)) {
      setHolidayError("duplicate")
      return
    }
    if (holidays.length >= 100) {
      setHolidayError("holidayLimit")
      return
    }
    update({ holidays: [...holidays, { date, name: holidayName.trim() }] })
    setHolidayDate("")
    setHolidayName("")
    setHolidayError(null)
  }
  const steps = result
    ? [
        {
          id: "range",
          formula:
            `${t("working.start")}: ${startDate} (${t(includeStart ? "working.included" : "working.excluded")}); ${t("working.end")}: ${endDate} (${t(includeEnd ? "working.included" : "working.excluded")})`.replace(
              /[0-9]/g,
              (digit) => number(Number(digit))
            ),
        },
        {
          id: "weekdays",
          formula: `${t("working.weekdayCounts")}: ${days.map((day) => `${weekday(day)} ${number(result.weekdayCounts[day])}`).join(", ")}`,
        },
        {
          id: "off",
          formula: `${t("working.offDays")}: ${offDays.map(weekday).join(", ")}`,
        },
        {
          id: "holidays",
          formula: `${t("working.removed")}: ${number(result.holidays)}`,
        },
        {
          id: "total",
          formula: `${number(result.total)} ? ${number(result.weekend)} ? ${number(result.holidays)} = ${number(result.working)}`,
        },
      ]
    : []
  return (
    <CalcShell
      icon={CalendarCheck}
      title={tool.name[language]}
      description={tool.description[language]}
      modeLabel={tool.name[language]}
      mode={mode}
      modes={[
        { id: "working", label: t("working.working") },
        { id: "business", label: t("working.business") },
      ]}
      onModeChange={setMode}
      input={
        <InputCard
          onExample={() => {
            setStart("2024-01-01")
            setEnd("2024-01-31")
          }}
          onReset={reset}
        >
          <DateField
            label={t("working.start")}
            value={start}
            onChange={setStart}
            currentYear={2100}
            error={startInvalid ? "invalidDate" : undefined}
          />
          <DateField
            label={t("working.end")}
            value={end}
            onChange={setEnd}
            currentYear={2100}
            error={endInvalid ? "invalidDate" : undefined}
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={includeStart}
              onChange={(e) => setIncludeStart(e.target.checked)}
            />
            {t("working.includeStart")}
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={includeEnd}
              onChange={(e) => setIncludeEnd(e.target.checked)}
            />
            {t("working.includeEnd")}
          </label>
          {result?.swapped && (
            <p role="status" className="text-sm text-muted-foreground">
              {t("working.swapped")}
            </p>
          )}
          <SegmentedControl
            label={t(
              mode === "working"
                ? "working.weekendLabel"
                : "working.businessLabel"
            )}
            value={preset}
            onChange={choose}
            options={options[mode].map((item) => ({
              id: item.id,
              label: t(`working.${item.id}`),
            }))}
          />
          <div
            role="group"
            aria-label={t(
              mode === "working"
                ? "working.weekendLabel"
                : "working.businessLabel"
            )}
            className="flex flex-wrap gap-2"
          >
            {days.map((day) => (
              <button
                type="button"
                key={day}
                aria-pressed={selected.includes(day)}
                onClick={() => toggle(day)}
                className={`rounded-full border px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary ${selected.includes(day) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface"}`}
              >
                {new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en", {
                  weekday: "short",
                  timeZone: "UTC",
                }).format(new Date(Date.UTC(2024, 0, 7 + day)))}
              </button>
            ))}
          </div>
          {mode === "working" && (
            <section className="space-y-3 border-t border-border pt-4">
              <div onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addHoliday() } }}>
              <DateField
                label={t("working.holidayDate")}
                value={holidayDate}
                currentYear={2100}
                error={
                  holidayError === "invalidDate" ? "invalidDate" : undefined
                }
                onChange={(value) => {
                  setHolidayDate(value)
                  setHolidayError(null)
                }}
              />
              </div>
              <label className="block text-sm font-medium">
                {t("working.holidayName")}
                <Input
                  value={holidayName}
                  maxLength={40}
                  onChange={(event) =>
                    setHolidayName(event.currentTarget.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault()
                      addHoliday()
                    }
                  }}
                />
              </label>
              <Button type="button" variant="outline" onClick={addHoliday}>
                {t("working.addHoliday")}
              </Button>
              {holidayError && holidayError !== "invalidDate" && (
                <p role="alert" className="text-sm text-destructive">
                  {t(`working.${holidayError}`)}
                </p>
              )}
              <ul className="space-y-2">
                {sortedHolidays.map((holiday) => {
                  const day = parseDate(holiday.date)!
                  const outside =
                    startDay !== null &&
                    endDay !== null &&
                    (day < Math.min(startDay, endDay) ||
                      day > Math.max(startDay, endDay))
                  const isWeekend = weekend.includes(
                    new Date(day * 86400000).getUTCDay()
                  )
                  return (
                    <li
                      key={holiday.date}
                      className={`flex flex-wrap items-center gap-2 text-sm ${outside ? "text-muted-foreground" : ""}`}
                    >
                      <span>
                        {holiday.date.replace(/[0-9]/g, (digit) =>
                          number(Number(digit))
                        )}{" "}
                        {holiday.name}
                      </span>
                      {outside && <span>{t("working.outside")}</span>}
                      {isWeekend && <span>{t("working.alreadyWeekend")}</span>}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`${t("working.removeHoliday")} ${holiday.date} ${holiday.name}`}
                        onClick={() =>
                          update({
                            holidays: holidays.filter(
                              (item) => parseDate(item.date) !== day
                            ),
                          })
                        }
                      >
                        {t("working.removeHoliday")}
                      </Button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
        </InputCard>
      }
      result={
        <div className="space-y-4">
          <ResultCard
            label={label}
            primary={result ? number(result.working) : ""}
            plainText={summary}
            empty={!result && !error}
            error={error}
            emptyMessage={t("calc.empty")}
            chips={
              result
                ? [
                    {
                      id: "total",
                      text: `${t("working.total")}: ${number(result.total)}`,
                    },
                    {
                      id: "off",
                      text: `${t(mode === "working" ? "working.weekend" : "working.nonBusiness")}: ${number(result.weekend)}`,
                    },
                    {
                      id: "extra",
                      text:
                        mode === "working"
                          ? `${t("working.holidays")}: ${number(result.holidays)}`
                          : `${t("working.perWeek")}: ${number(workweek.length)}`,
                    },
                  ]
                : []
            }
          />
          {result && (
            <>
              <details
                key={result.months.length <= 1 ? "short" : "long"}
                open={result.months.length <= 1 || undefined}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <summary className="cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-primary">
                  {t("working.monthTable")}
                </summary>
                <div className="overflow-x-auto">
                  <table className="mt-3 w-full text-sm">
                    <thead>
                      <tr>
                        <th>{t("working.month")}</th>
                        <th>{label}</th>
                        <th>{t("working.off")}</th>
                        {mode === "working" && <th>{t("working.holidays")}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {result.months.map((row) => (
                        <tr
                          key={row.key}
                          className="border-t border-border text-center"
                        >
                          <th scope="row" className="py-2 text-left">
                            {new Intl.DateTimeFormat(
                              language === "bn" ? "bn-BD" : "en",
                              {
                                month: "short",
                                year: "numeric",
                                timeZone: "UTC",
                              }
                            ).format(new Date(row.key + "-01T00:00:00Z"))}
                          </th>
                          <td>{number(row.working)}</td>
                          <td>{number(row.weekend)}</td>
                          {mode === "working" && (
                            <td>{number(row.holidays)}</td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {result.months.map((row) => (
                    <div
                      key={row.key}
                      className="mt-2 flex h-6 overflow-hidden rounded bg-muted text-xs"
                      aria-label={`${row.key}: ${label} ${number(row.working)}, ${t("working.off")} ${number(row.weekend)}, ${t("working.holidays")} ${number(row.holidays)}`}
                    >
                      {[
                        {
                          value: row.working,
                          color: "bg-primary text-primary-foreground",
                        },
                        {
                          value: row.weekend,
                          color: "bg-muted-foreground text-background",
                        },
                        ...(mode === "working"
                          ? [
                              {
                                value: row.holidays,
                                color: "bg-success text-foreground",
                              },
                            ]
                          : []),
                      ].map(
                        (part, index) =>
                          part.value > 0 && (
                            <span
                              key={index}
                              className={`flex min-w-6 items-center justify-center ${part.color}`}
                              style={{ flexGrow: part.value, flexBasis: 0 }}
                            >
                              {number(part.value)}
                            </span>
                          )
                      )}
                    </div>
                  ))}
                </div>
              </details>
              <StepsPanel steps={steps} />
            </>
          )}
        </div>
      }
    />
  )
}

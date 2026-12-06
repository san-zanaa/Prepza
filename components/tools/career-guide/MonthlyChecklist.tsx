import { useState } from "react"
import { ArrowUpRight, CalendarDays } from "lucide-react"
import type { Roadmap } from "@/lib/career-guide/roadmap"
import { progress } from "@/lib/career-guide/roadmap"
import type { SavedPlan } from "@/lib/career-guide/storage"
import { panel, ProgressBar, useCareerText } from "./shared"

export function MonthlyChecklist({
  roadmap,
  plan,
  onMonth,
  onComplete,
}: {
  roadmap: Roadmap
  plan: SavedPlan
  onMonth: (index: number) => void
  onComplete: (id: string, checked: boolean) => void
}) {
  const { label, language, number, time } = useCareerText()
  const [pending, setPending] = useState(false)
  const month = roadmap.months[plan.month]
  const visible = month.weekly
    .map((task, index) => ({ task, index }))
    .filter(({ task }) => !pending || !plan.completed.includes(task.id))

  return (
    <div className="space-y-5">
      <nav className={panel} aria-labelledby="career-timeline">
        <h2
          id="career-timeline"
          className="flex items-center gap-2 text-lg font-semibold"
        >
          <CalendarDays aria-hidden className="size-5 text-brand" />
          {label("timeline")}
        </h2>
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {roadmap.months.map((milestone, index) => (
            <li key={index} className="min-w-0">
              <button
                type="button"
                aria-current={index === plan.month ? "step" : undefined}
                aria-controls="career-checklist"
                onClick={() => onMonth(index)}
                className="w-full cursor-pointer space-y-2 rounded-xl border border-border bg-background p-3 text-start hover:border-primary focus-visible:outline-2 focus-visible:outline-primary aria-[current=step]:border-primary aria-[current=step]:bg-primary/10"
              >
                <span className="block font-semibold wrap-break-word">
                  {milestone.title[language]}
                </span>
                <ProgressBar
                  title={`${label("month")} ${number(index + 1)}`}
                  {...progress(
                    milestone.weekly.map((task) => task.id),
                    plan.completed
                  )}
                />
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <section
        id="career-checklist"
        className={panel}
        aria-labelledby="career-month-title"
      >
        <header>
          <p className="text-sm font-semibold text-brand">
            {label("month")} {number(plan.month + 1)}
          </p>
          <h2 id="career-month-title" className="mt-1 text-xl font-semibold">
            {month.title[language]}
          </h2>
        </header>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-3 text-sm">
            <h3 className="font-semibold">{label("objectives")}</h3>
            <ul className="mt-2 list-disc space-y-1 ps-5 text-muted-foreground">
              {month.objectives.map((item) => (
                <li key={item.en}>{item[language]}</li>
              ))}
            </ul>
          </div>
          <dl className="space-y-2 rounded-xl border border-border bg-background p-3 text-sm">
            <div>
              <dt className="font-semibold">{label("criteria")}</dt>
              <dd className="text-muted-foreground">
                {month.criteria[language]}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">{label("outcome")}</dt>
              <dd className="text-muted-foreground">
                {month.outcome[language]}
              </dd>
            </div>
          </dl>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{label("checklist")}</h3>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={pending}
              onChange={(event) => setPending(event.target.checked)}
            />
            {label("pending")}
          </label>
        </div>
        {!visible.length && (
          <p role="status" className="text-sm text-muted-foreground">
            {label("noPending")}
          </p>
        )}
        <ol className="space-y-3">
          {visible.map(({ task, index }) => {
            const checked = plan.completed.includes(task.id)
            const week = `${label("week")} ${number(index + 1)}`
            return (
              <li
                key={task.id}
                className="space-y-3 rounded-xl border border-border bg-background p-3 sm:p-4"
              >
                <ProgressBar
                  title={week}
                  {...progress([task.id], plan.completed)}
                />
                <label className="flex min-h-11 cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) =>
                      onComplete(task.id, event.target.checked)
                    }
                    className="mt-1 size-4 shrink-0 accent-primary"
                  />
                  <span className="min-w-0">
                    <span className="block font-semibold wrap-break-word">
                      {task.title[language]}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {label(task.category)} · {label(task.difficulty)} ·{" "}
                      {time(task.minutes)}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {task.description[language]}
                    </span>
                  </span>
                </label>
                {task.extra && (
                  <p className="ps-7 text-sm text-muted-foreground">
                    {task.extra[language]}
                  </p>
                )}
                {task.resource && (
                  <a
                    href={task.resource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="ms-7 inline-flex items-center gap-1 text-sm font-medium text-brand underline-offset-4 hover:underline"
                  >
                    {task.resource.title[language]}{" "}
                    <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

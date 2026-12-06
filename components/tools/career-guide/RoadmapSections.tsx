import { ArrowUpRight } from "lucide-react"
import { learningLanguages, levels } from "@/data/career-guide/assessment"
import type { Roadmap } from "@/lib/career-guide/roadmap"
import { progress } from "@/lib/career-guide/roadmap"
import type { SavedPlan } from "@/lib/career-guide/storage"
import { panel, ProgressBar, useCareerText } from "./shared"

export function RoadmapOverview({
  roadmap,
  plan,
}: {
  roadmap: Roadmap
  plan: SavedPlan
}) {
  const { label, language, number, time } = useCareerText()
  const tasks = progress(
    roadmap.months.flatMap((month) => month.weekly.map((task) => task.id)),
    plan.completed
  )
  const level = plan.profile.level
  const stats = [
    [label("experience"), level ? levels[level][language] : label("empty")],
    [label("duration"), label("sixMonths")],
    [label("weeklyTime"), time(roadmap.weeklyMinutes)],
    [label("completed"), number(tasks.count)],
    [label("remaining"), number(tasks.total - tasks.count)],
  ]
  return (
    <section className={panel} aria-labelledby="career-overview-title">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-brand">
          {label("overview")} ·{" "}
          {label(roadmap.dedicated ? "dedicated" : "startingPlan")}
        </p>
        <h1
          id="career-overview-title"
          className="text-2xl font-semibold tracking-tight wrap-break-word sm:text-3xl"
        >
          {roadmap.career.title[language]}
        </h1>
        <p className="text-muted-foreground">
          {roadmap.career.focus[language]}
        </p>
        {!roadmap.dedicated && (
          <p className="rounded-lg border border-border bg-background p-3 text-sm">
            {label("startingNote")}
          </p>
        )}
      </header>
      <dl className="grid grid-cols-2 gap-2 xl:grid-cols-5">
        {stats.map(([title, value]) => (
          <div
            key={title}
            className="min-w-0 rounded-xl border border-border bg-background p-3"
          >
            <dt className="text-xs text-muted-foreground">{title}</dt>
            <dd className="mt-1 font-semibold wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-4 md:grid-cols-2">
        <ProgressBar title={label("overall")} {...tasks} />
        <ProgressBar
          title={label("learned")}
          {...progress(
            roadmap.skills.map((skill) => skill.id),
            plan.learned
          )}
        />
      </div>
      <div className="space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
        <p>
          <strong className="text-foreground">{label("outcome")} · </strong>
          {roadmap.career.artifact[language]}
        </p>
        <p className="wrap-break-word">
          {roadmap.context[language]} {roadmap.languagePractice[language]}
        </p>
        <p>{label("outcomeNote")}</p>
      </div>
    </section>
  )
}

export function SkillsSection({
  roadmap,
  learned,
  onChange,
}: {
  roadmap: Roadmap
  learned: string[]
  onChange: (id: string, checked: boolean) => void
}) {
  const { label, language, number, time } = useCareerText()
  return (
    <section className={panel} aria-labelledby="career-skills-title">
      <h2 id="career-skills-title" className="text-xl font-semibold">
        {label("skills")}
      </h2>
      <ProgressBar
        title={label("learned")}
        {...progress(
          roadmap.skills.map((skill) => skill.id),
          learned
        )}
      />
      {(["essential", "important", "bonus"] as const).map((importance) => {
        const skills = roadmap.skills.filter(
          (skill) => skill.importance === importance
        )
        if (!skills.length) return null
        return (
          <fieldset key={importance}>
            <legend className="mb-2 font-semibold">{label(importance)}</legend>
            <div className="grid gap-2 md:grid-cols-2">
              {skills.map((skill) => (
                <label
                  key={skill.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-3 has-checked:border-primary"
                >
                  <input
                    type="checkbox"
                    className="mt-1 size-4 shrink-0 accent-primary"
                    checked={learned.includes(skill.id)}
                    onChange={(event) =>
                      onChange(skill.id, event.target.checked)
                    }
                  />
                  <span className="min-w-0">
                    <span className="block font-medium wrap-break-word">
                      {skill.name[language]}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {label("order")} {number(skill.order)} · {label("month")}{" "}
                      {number(skill.month + 1)} · {time(skill.minutes)}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {skill.description[language]}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )
      })}
    </section>
  )
}

export function ResourcesSection({ roadmap }: { roadmap: Roadmap }) {
  const { label, language, number } = useCareerText()
  return (
    <section className={panel} aria-labelledby="career-resources-title">
      <header>
        <h2 id="career-resources-title" className="text-xl font-semibold">
          {label("resources")}
        </h2>
        {roadmap.resources.length > 0 && (
          <p className="mt-1 text-sm text-muted-foreground">
            {label("resourceLanguage")}
          </p>
        )}
      </header>
      <div className="grid gap-2 md:grid-cols-2">
        {roadmap.resources.map((resource) => (
          <article
            key={resource.id}
            className="space-y-2 rounded-xl border border-border bg-background p-4"
          >
            <p className="text-xs font-medium text-muted-foreground">
              {label(resource.category)} · {resource.platform}
            </p>
            <h3 className="font-semibold">{resource.title[language]}</h3>
            <p className="text-sm text-muted-foreground">
              {resource.description[language]}
            </p>
            <p className="text-xs text-muted-foreground">
              {learningLanguages[resource.language][language]} ·{" "}
              {label(resource.access)} · {label(resource.verification)}
            </p>
            <a
              href={resource.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand underline-offset-4 hover:underline"
            >
              {label("open")}{" "}
              <span className="sr-only">{resource.title[language]}</span>
              <ArrowUpRight aria-hidden className="size-4" />
            </a>
          </article>
        ))}
      </div>
      <div>
        <h3 className="font-semibold">{label("ideas")}</h3>
        <ol className="mt-2 grid gap-2 md:grid-cols-2">
          {roadmap.months.map((month, index) => (
            <li
              key={index}
              className="rounded-lg border border-border bg-background p-3 text-sm"
            >
              <span className="text-muted-foreground">
                {label("month")} {number(index + 1)} ·{" "}
              </span>
              {month.project[language]}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

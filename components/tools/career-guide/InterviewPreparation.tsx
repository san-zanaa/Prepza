import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { InterviewQuestion } from "@/data/career-guide/interview-types"
import { progress } from "@/lib/career-guide/roadmap"
import {
  action,
  Field,
  panel,
  ProgressBar,
  selectClass,
  useCareerText,
} from "./shared"

function Answer({
  question,
  checked,
  onChange,
}: {
  question: InterviewQuestion
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const { label, language } = useCareerText()
  return (
    <div className="mt-3 space-y-3 border-t border-border pt-3 text-sm">
      <dl className="space-y-2">
        <div>
          <dt className="font-semibold">{label("answer")}</dt>
          <dd className="text-muted-foreground">{question.answer[language]}</dd>
        </div>
        <div>
          <dt className="font-semibold">{label("explanation")}</dt>
          <dd className="text-muted-foreground">
            {question.explanation[language]}
          </dd>
        </div>
        {question.example && (
          <div>
            <dt className="font-semibold">{label("example")}</dt>
            <dd className="text-muted-foreground">
              {question.example[language]}
            </dd>
          </div>
        )}
      </dl>
      <label className="flex min-h-11 cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="size-4 accent-primary"
        />
        {label("understood")}
      </label>
    </div>
  )
}

export function InterviewPreparation({
  questions,
  practiced,
  onPractice,
}: {
  questions: InterviewQuestion[]
  practiced: string[]
  onPractice: (id: string, checked: boolean) => void
}) {
  const { label, language, number } = useCareerText()
  const [filter, setFilter] = useState("all")
  const [practiceMode, setPracticeMode] = useState(false)
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const filtered = questions.filter(
    (question) => filter === "all" || question.level === filter
  )
  const question = filtered[index]
  const position = (value: number) => {
    setIndex(value)
    setRevealed(false)
  }
  const answerFor = (item: InterviewQuestion) => (
    <Answer
      question={item}
      checked={practiced.includes(item.id)}
      onChange={(checked) => onPractice(item.id, checked)}
    />
  )
  return (
    <section className={panel} aria-labelledby="career-interview-title">
      <h2 id="career-interview-title" className="text-xl font-semibold">
        {label("interview")}
      </h2>
      <ProgressBar
        title={label("practiced")}
        {...progress(
          questions.map((item) => item.id),
          practiced
        )}
      />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Field label={label("experience")}>
          <select
            className={selectClass}
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value)
              position(0)
            }}
          >
            {(["all", "beginner", "intermediate", "advanced"] as const).map(
              (level) => (
                <option key={level} value={level}>
                  {label(level)}
                </option>
              )
            )}
          </select>
        </Field>
        <Button
          type="button"
          variant="outline"
          className={action}
          onClick={() => {
            setPracticeMode(!practiceMode)
            position(0)
          }}
        >
          {label(practiceMode ? "browseQuestions" : "practiceMode")}
        </Button>
      </div>
      {practiceMode ? (
        <div className="space-y-3 rounded-xl border border-border bg-background p-4">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {number(index + 1)} / {number(filtered.length)} ·{" "}
            {label(question.level)} · {label(question.category)}
          </p>
          <h3 className="font-semibold wrap-break-word">
            {question.title[language]}
          </h3>
          {revealed ? (
            answerFor(question)
          ) : (
            <Button
              type="button"
              className={action}
              onClick={() => setRevealed(true)}
            >
              {label("reveal")}
            </Button>
          )}
          <div className="flex flex-wrap justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => position(index - 1)}
              disabled={index === 0}
            >
              {label("back")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => position(index + 1)}
              disabled={index === filtered.length - 1}
            >
              {label("next")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => (
            <details
              key={item.id}
              className="rounded-xl border border-border bg-background p-3"
            >
              <summary className="min-h-11 cursor-pointer py-2 font-medium wrap-break-word">
                {item.title[language]}
                <span className="mt-1 block text-xs text-muted-foreground">
                  {label(item.level)} · {label(item.category)}
                  {practiced.includes(item.id)
                    ? ` · ${label("practiced")}`
                    : ""}
                </span>
              </summary>
              {answerFor(item)}
            </details>
          ))}
        </div>
      )}
    </section>
  )
}

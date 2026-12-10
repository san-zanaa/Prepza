import { useRef, useState, type FormEvent } from "react"
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  education,
  levels,
  learningLanguages,
  skillCategories,
  methods,
  studyMinutes,
  studyDays,
  sampleAssessment,
  type Assessment,
} from "@/data/career-guide/assessment"
import type { CareerText } from "@/data/career-guide/catalog"
import { careerFor } from "@/lib/career-guide/roadmap"
import { steps, validation, type Draft } from "@/lib/career-guide/storage"
import { CareerPicker } from "./CareerPicker"
import {
  action,
  Choice,
  Field,
  panel,
  ProfileRows,
  selectClass,
  useCareerText,
  useFieldName,
} from "./shared"

type OptionProps<T extends string> = {
  options: Record<T, CareerText>
  multiple?: boolean
  value: T[]
  onChange: (value: T) => void
}

function Options<T extends string>({
  options,
  multiple,
  value,
  onChange,
}: OptionProps<T>) {
  const { language } = useCareerText()
  const name = useFieldName("option")
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {(Object.keys(options) as T[]).map((key) => (
        <Choice
          key={key}
          name={name}
          multiple={multiple}
          checked={value.includes(key)}
          onChange={() => onChange(key)}
        >
          {options[key][language]}
        </Choice>
      ))}
    </div>
  )
}

function toggle<T>(choices: T[], key: T) {
  return choices.includes(key)
    ? choices.filter((value) => value !== key)
    : [...choices, key]
}

export function AssessmentProfile({
  profile,
  edit,
}: {
  profile: Assessment
  edit?: (index: number) => void
}) {
  const { label, language, number, time } = useCareerText()
  const optionalDetails = (
    ["subject", "institution", "year", "studyLevel"] as const
  )
    .filter((key) => profile[key].trim())
    .map((key) => `${label(key)} · ${profile[key]}`)
  const existing = [
    ...profile.skills.map((key) => skillCategories[key][language]),
    ...profile.customSkills,
  ]
  return (
    <ProfileRows
      edit={edit}
      items={[
        {
          title: label("academic"),
          content: [
            profile.education
              ? education[profile.education][language]
              : label("empty"),
            ...optionalDetails,
          ].join("\n"),
        },
        {
          title: label("experience"),
          content: [
            profile.level ? levels[profile.level][language] : label("empty"),
            existing.join(", "),
          ]
            .filter(Boolean)
            .join("\n"),
        },
        {
          title: label("target"),
          content: profile.career
            ? careerFor(profile).title[language]
            : label("empty"),
        },
        {
          title: label("preferences"),
          content: [
            `${label("daily")} · ${time(profile.minutes)}`,
            `${label("days")} · ${number(profile.days)}`,
            `${label("weeklyTime")} · ${time(profile.minutes * profile.days)}`,
            learningLanguages[profile.language][language],
            profile.methods.map((key) => methods[key][language]).join(" · "),
          ]
            .filter(Boolean)
            .join("\n"),
        },
      ]}
    />
  )
}

export function AssessmentWizard({
  draft,
  onDraft,
  onCancel,
  onGenerate,
  generating,
}: {
  draft: Draft
  onDraft: (draft: Draft) => void
  onCancel: () => void
  onGenerate: (profile: Assessment) => void
  generating: boolean
}) {
  const { profile, step } = draft
  const { label, number, time } = useCareerText()
  const heading = useRef<HTMLHeadingElement>(null)
  const [error, setError] = useState<ReturnType<typeof validation>>()
  const [customSkill, setCustomSkill] = useState("")
  const patch = (changes: Partial<Assessment>) => {
    setError(undefined)
    onDraft({ step, profile: { ...profile, ...changes } })
  }
  const go = (next: number) => {
    setError(undefined)
    onDraft({ step: next, profile })
    heading.current?.focus()
  }
  const addSkill = () => {
    const name = customSkill.trim()
    if (
      name &&
      profile.customSkills.length < 15 &&
      !profile.customSkills.some(
        (skill) => skill.toLocaleLowerCase() === name.toLocaleLowerCase()
      )
    ) {
      patch({ customSkills: [...profile.customSkills, name] })
    }
    setCustomSkill("")
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (generating) return
    const invalidStep =
      step === 4 ? steps.findIndex((item) => validation(profile, item)) : step
    const issue =
      invalidStep >= 0 ? validation(profile, steps[invalidStep]) : undefined
    if (issue) {
      if (invalidStep !== step) go(invalidStep)
      setError(issue)
      return
    }
    if (step === 4) onGenerate(profile)
    else go(step + 1)
  }
  return (
    <section className={panel} aria-labelledby="assessment-heading">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <h1
          id="assessment-heading"
          className="text-2xl font-semibold tracking-tight"
        >
          {label("assessment")}
        </h1>
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={generating}
        >
          {label("cancel")}
        </Button>
      </header>
      <ol
        aria-label={label("assessment")}
        className="grid grid-cols-5 gap-1 sm:gap-2"
      >
        {steps.map((item, index) => (
          <li key={item} aria-current={index === step ? "step" : undefined}>
            <span
              className={`block h-1.5 rounded-full ${index <= step ? "bg-primary" : "bg-muted"}`}
            />
            <span className="mt-2 block text-center text-xs text-muted-foreground sm:text-left">
              {number(index + 1)}{" "}
              <span className="sr-only sm:not-sr-only">{label(item)}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          ref={heading}
          tabIndex={-1}
          className="text-lg font-semibold focus:outline-none"
        >
          {label(steps[step])}
        </h2>
        {step === 0 && (
          <Button
            type="button"
            variant="outline"
            className={action}
            onClick={() => onDraft({ step: 0, profile: sampleAssessment })}
          >
            {label("sample")}
          </Button>
        )}
      </div>
      <form onSubmit={submit} className="space-y-5">
        {step === 0 && (
          <>
            <fieldset aria-label={label("academic")}>
              <Options
                options={education}
                value={profile.education ? [profile.education] : []}
                onChange={(value) => patch({ education: value })}
              />
            </fieldset>
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="mb-2 text-sm text-muted-foreground">
                {label("optional")}
              </legend>
              {(["subject", "institution", "year", "studyLevel"] as const).map(
                (key) => (
                  <Field key={key} label={label(key)}>
                    <Input
                      value={profile[key]}
                      inputMode={key === "year" ? "numeric" : "text"}
                      maxLength={key === "year" ? 4 : 120}
                      aria-invalid={
                        key === "year" && error === "invalidYear"
                          ? true
                          : undefined
                      }
                      onChange={(event) => patch({ [key]: event.target.value })}
                    />
                  </Field>
                )
              )}
            </fieldset>
          </>
        )}
        {step === 1 && (
          <>
            <fieldset aria-label={label("experience")}>
              <Options
                options={levels}
                value={profile.level ? [profile.level] : []}
                onChange={(value) => patch({ level: value })}
              />
            </fieldset>
            <fieldset>
              <legend className="mb-2 font-medium">{label("existing")}</legend>
              <Options
                options={skillCategories}
                multiple
                value={profile.skills}
                onChange={(value) =>
                  patch({ skills: toggle(profile.skills, value) })
                }
              />
            </fieldset>
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Field label={label("customSkill")}>
                  <Input
                    maxLength={60}
                    value={customSkill}
                    onChange={(event) => setCustomSkill(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault()
                        addSkill()
                      }
                    }}
                  />
                </Field>
              </div>
              <Button
                type="button"
                variant="outline"
                className={action}
                onClick={addSkill}
                disabled={
                  !customSkill.trim() || profile.customSkills.length >= 15
                }
              >
                {label("add")}
              </Button>
            </div>
            {Boolean(profile.customSkills.length) && (
              <ul className="flex flex-wrap gap-2">
                {profile.customSkills.map((skill) => (
                  <li key={skill}>
                    <Button
                      type="button"
                      variant="secondary"
                      className={action}
                      aria-label={`${label("remove")} · ${skill}`}
                      onClick={() =>
                        patch({
                          customSkills: profile.customSkills.filter(
                            (item) => item !== skill
                          ),
                        })
                      }
                    >
                      {skill} ×
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        {step === 2 && (
          <>
            <CareerPicker
              selected={profile.career}
              onChange={(career) => patch({ career })}
            />
            {profile.career === "custom" && (
              <Field label={label("custom")}>
                <Input
                  value={profile.customCareer}
                  maxLength={120}
                  onChange={(event) =>
                    patch({ customCareer: event.target.value })
                  }
                />
              </Field>
            )}
          </>
        )}
        {step === 3 && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={label("daily")}>
                <select
                  className={selectClass}
                  value={profile.minutes}
                  onChange={(event) =>
                    patch({ minutes: Number(event.target.value) })
                  }
                >
                  {studyMinutes.map((minutes) => (
                    <option key={minutes} value={minutes}>
                      {time(minutes)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={label("days")}>
                <select
                  className={selectClass}
                  value={profile.days}
                  onChange={(event) =>
                    patch({ days: Number(event.target.value) })
                  }
                >
                  {studyDays.map((days) => (
                    <option key={days} value={days}>
                      {number(days)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <p className="text-sm text-muted-foreground">
              {label("weeklyTime")} · {time(profile.minutes * profile.days)}
            </p>
            <fieldset>
              <legend className="mb-2 font-medium">{label("language")}</legend>
              <Options
                options={learningLanguages}
                value={[profile.language]}
                onChange={(language) => patch({ language })}
              />
            </fieldset>
            <fieldset>
              <legend className="mb-2 font-medium">{label("methods")}</legend>
              <Options
                options={methods}
                multiple
                value={profile.methods}
                onChange={(method) =>
                  patch({ methods: toggle(profile.methods, method) })
                }
              />
            </fieldset>
          </>
        )}
        {step === 4 && (
          <AssessmentProfile
            profile={profile}
            edit={generating ? undefined : go}
          />
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {label(error)}
          </p>
        )}
        <footer className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
          {step > 0 && (
            <Button
              type="button"
              variant="outline"
              className={action}
              onClick={() => go(step - 1)}
              disabled={generating}
            >
              <ArrowLeft aria-hidden />
              {label("back")}
            </Button>
          )}
          <Button
            type="submit"
            className={`${action} ml-auto`}
            disabled={generating}
          >
            {generating ? (
              <LoaderCircle aria-hidden className="motion-safe:animate-spin" />
            ) : (
              <ArrowRight aria-hidden />
            )}
            {label(
              generating ? "generating" : step === 4 ? "generate" : "next"
            )}
          </Button>
        </footer>
      </form>
    </section>
  )
}

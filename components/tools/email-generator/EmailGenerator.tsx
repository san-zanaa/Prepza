"use client"

import { useCallback, useId, useRef, useState } from "react"
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Mail,
} from "lucide-react"

import {
  categories,
  type Category,
  type EmailDraft,
  type EmailValues,
  type Style,
} from "@/data/email-generator/schema"
import { generateEmail } from "@/lib/email-generator/templates"
import {
  validateEmail,
  type FormErrors,
} from "@/lib/email-generator/validation"
import { EmailExamples } from "./EmailExamples"
import {
  EmailConfirmation,
  EmailToast,
  type Confirmation,
  type Notice,
} from "./EmailFeedback"
import { EmailForm } from "./EmailForm"
import { EmailWorkspace, type NoticeKey } from "./EmailWorkspace"
import { useEmailText } from "./shared"

const icons = {
  job: BriefcaseBusiness,
  internship: GraduationCap,
  leave: CalendarDays,
  extension: ClipboardList,
}

interface Generated {
  original: EmailDraft
  edited: EmailDraft
  style: Style
  revision: number
}

interface Entry {
  values: EmailValues
  style: Style
  errors: FormErrors
  revision: number
  generated?: Generated
}

const empty: Entry = { values: {}, style: "formal", errors: {}, revision: 0 }

export function EmailGenerator() {
  const { label } = useEmailText()
  const formId = useId()
  const [category, setCategory] = useState<Category>("job")
  const [entries, setEntries] = useState<Partial<Record<Category, Entry>>>({})
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const workspaceHeading = useRef<HTMLHeadingElement>(null)
  const entry = entries[category] ?? empty
  const { generated } = entry
  const onNotice = (key: NoticeKey, error = false) => setNotice({ key, error })
  const dismiss = useCallback(() => setNotice(null), [])
  const update = (change: (previous: Entry) => Entry) =>
    setEntries((previous) => ({
      ...previous,
      [category]: change(previous[category] ?? empty),
    }))

  async function generate() {
    setBusy(true)
    setNotice(null)
    try {
      // Let the loading state paint before generating and focusing the editor.
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => window.setTimeout(resolve, 0))
      )
      const email = generateEmail(category, entry.style, entry.values)
      update((previous) => ({
        ...previous,
        errors: {},
        generated: {
          original: email,
          edited: email,
          style: entry.style,
          revision: entry.revision,
        },
      }))
      onNotice("generated")
      requestAnimationFrame(() => workspaceHeading.current?.focus())
    } catch {
      onNotice("generationError", true)
    } finally {
      setBusy(false)
    }
  }

  function requestGeneration() {
    if (
      generated &&
      (generated.original.subject !== generated.edited.subject ||
        generated.original.body !== generated.edited.body)
    ) {
      setConfirmation("regenerate")
    } else {
      void generate()
    }
  }

  function confirm() {
    setConfirmation(null)
    if (confirmation === "regenerate") {
      void generate()
    } else if (confirmation === "clear") {
      update((previous) => ({ ...previous, generated: undefined }))
      onNotice("cleared")
      requestAnimationFrame(() => workspaceHeading.current?.focus())
    } else if (confirmation === "reset") {
      update(() => empty)
      onNotice("resetDone")
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl min-w-0 gap-5">
      <header className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-7">
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-brand">
          <Mail aria-hidden className="size-4" />
          {label("tagline")}
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          {label("title")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {label("intro")}
        </p>
      </header>
      <fieldset disabled={busy}>
        <legend className="mb-2 text-sm font-semibold">
          {label("purposes")}
        </legend>
        <div className="grid gap-2 min-[420px]:grid-cols-2 xl:grid-cols-4">
          {categories.map((item) => {
            const Icon = icons[item]
            return (
              <label
                key={item}
                className="flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:outline-2 has-focus-visible:outline-primary"
              >
                <input
                  type="radio"
                  name="email-purpose"
                  value={item}
                  checked={item === category}
                  className="sr-only"
                  onChange={() => {
                    setCategory(item)
                    dismiss()
                  }}
                />
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-brand">
                  <Icon aria-hidden className="size-4.5" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-start justify-between gap-1 text-sm font-semibold">
                    {label(item)}{" "}
                    {category === item && (
                      <ArrowUpRight
                        aria-hidden
                        className="mt-0.5 size-3.5 shrink-0 text-brand"
                      />
                    )}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    {label(`${item}Desc`)}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <div className="grid min-w-0 items-start gap-4 md:grid-cols-2">
        <EmailForm
          key={category}
          formId={formId}
          category={category}
          values={entry.values}
          style={entry.style}
          errors={entry.errors}
          busy={busy}
          hasDraft={Boolean(generated)}
          onField={(patch) =>
            update((previous) => {
              const values = { ...previous.values, ...patch }
              return {
                ...previous,
                values,
                revision:
                  previous.revision + (Object.hasOwn(patch, "email") ? 0 : 1),
                errors: Object.keys(previous.errors).length
                  ? validateEmail(category, values)
                  : previous.errors,
              }
            })
          }
          onStyle={(style) =>
            update((previous) => ({
              ...previous,
              style,
              revision: previous.revision + 1,
            }))
          }
          onInvalid={(errors) => {
            update((previous) => ({ ...previous, errors }))
            onNotice("formError", true)
          }}
          onSubmit={requestGeneration}
          onReset={() => {
            if (
              generated ||
              entry.style !== empty.style ||
              Object.values(entry.values).some(Boolean)
            )
              setConfirmation("reset")
            else {
              update(() => empty)
              onNotice("resetDone")
            }
          }}
        />
        <div className="grid min-w-0 gap-4">
          <EmailWorkspace
            formId={formId}
            heading={workspaceHeading}
            draft={generated?.edited}
            style={generated?.style}
            changed={Boolean(
              generated && generated.revision !== entry.revision
            )}
            busy={busy}
            recipient={entry.values.email ?? ""}
            onEdit={(change) =>
              update((previous) =>
                previous.generated
                  ? {
                      ...previous,
                      generated: {
                        ...previous.generated,
                        edited: { ...previous.generated.edited, ...change },
                      },
                    }
                  : previous
              )
            }
            onClear={() => setConfirmation("clear")}
            onNotice={onNotice}
          />
          <EmailExamples key={category} category={category} />
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{label("privacy")}</p>
      {confirmation && (
        <EmailConfirmation
          action={confirmation}
          onCancel={() => setConfirmation(null)}
          onConfirm={confirm}
        />
      )}
      <EmailToast notice={notice} onDismiss={dismiss} />
    </div>
  )
}

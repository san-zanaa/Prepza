import { useId, type FormEvent } from "react"
import { LoaderCircle, MailPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  fields,
  leaveTypes,
  maxLength,
  styles,
  type Category,
  type EmailValues,
  type FieldName,
  type Style,
} from "@/data/email-generator/schema"
import {
  validateEmail,
  type FormErrors,
} from "@/lib/email-generator/validation"
import { actionClass, selectClass, textareaClass, useEmailText } from "./shared"

export function EmailForm({
  formId,
  category,
  values,
  style,
  errors,
  busy,
  hasDraft,
  onField,
  onStyle,
  onSubmit,
  onInvalid,
  onReset,
}: {
  formId: string
  category: Category
  values: EmailValues
  style: Style
  errors: FormErrors
  busy: boolean
  hasDraft: boolean
  onField: (patch: EmailValues) => void
  onStyle: (style: Style) => void
  onSubmit: () => void
  onInvalid: (errors: FormErrors) => void
  onReset: () => void
}) {
  const { label } = useEmailText()
  const id = useId()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const found = validateEmail(category, values)
    for (const field of fields[category]) {
      const input = event.currentTarget.elements.namedItem(field.name)
      if (
        field.kind === "date" &&
        input instanceof HTMLInputElement &&
        input.validity.badInput
      ) {
        found[field.name] = "invalidDate"
      }
    }
    const first = fields[category].find(({ name }) => found[name])
    if (first) {
      onInvalid(found)
      const input = event.currentTarget.elements.namedItem(first.name)
      if (input instanceof HTMLElement) input.focus()
      return
    }
    onSubmit()
  }

  const change = (name: FieldName, value: string) => onField({ [name]: value })
  return (
    <Card className="min-w-0 p-4 sm:p-6">
      <form
        id={formId}
        aria-labelledby={`${id}-heading`}
        className="space-y-5"
        noValidate
        onSubmit={submit}
      >
        <header>
          <h2 id={`${id}-heading`} className="text-lg font-semibold">
            {label("details")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {label("requiredHint")}
          </p>
        </header>
        <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
          {fields[category].map((field) => {
            const { name, kind, required } = field
            const error = errors[name]
            const inputId = `${id}-${name}`
            const description = error
              ? `${inputId}-error`
              : name === "email"
                ? `${inputId}-hint`
                : undefined
            const props = {
              id: inputId,
              name,
              required,
              value: values[name] ?? "",
              "aria-invalid": error ? true : undefined,
              "aria-describedby": description,
              maxLength: maxLength(field),
            }
            return (
              <div
                key={name}
                className={`min-w-0 space-y-1.5 ${kind === "textarea" ? "sm:col-span-2" : ""}`}
              >
                <label htmlFor={inputId} className="block text-sm font-medium">
                  {label(field.label ?? name)}{" "}
                  {required && (
                    <span aria-hidden className="text-brand">
                      *
                    </span>
                  )}
                </label>
                {kind === "textarea" ? (
                  <textarea
                    {...props}
                    rows={3}
                    className={textareaClass}
                    onChange={(event) => change(name, event.target.value)}
                  />
                ) : kind === "select" ? (
                  <select
                    {...props}
                    className={selectClass}
                    onChange={(event) => change(name, event.target.value)}
                  >
                    <option value="">{label("chooseLeave")}</option>
                    {leaveTypes.map((type) => (
                      <option key={type} value={type}>
                        {label(type)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    {...props}
                    type={kind ?? "text"}
                    onChange={(event) => change(name, event.target.value)}
                  />
                )}
                {error ? (
                  <p
                    id={`${inputId}-error`}
                    className="text-sm text-destructive"
                  >
                    {label(error)}
                  </p>
                ) : (
                  name === "email" && (
                    <p
                      id={`${inputId}-hint`}
                      className="text-xs text-muted-foreground"
                    >
                      {label("emailHint")}
                    </p>
                  )
                )}
              </div>
            )
          })}
          {category === "job" && (
            <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-3 sm:col-span-2">
              <input
                type="checkbox"
                checked={Boolean(values.attachCv)}
                className="mt-1 size-4 shrink-0 accent-primary"
                onChange={(event) =>
                  onField({ attachCv: event.target.checked })
                }
              />
              <span className="text-sm font-medium">
                {label("attach")}
                <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                  {label("attachHint")}
                </span>
              </span>
            </label>
          )}
        </fieldset>
        <fieldset disabled={busy} className="space-y-2">
          <legend className="mb-2 font-semibold">{label("style")}</legend>
          {styles.map((item) => (
            <label
              key={item}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-3 has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:outline-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name={`${id}-style`}
                value={item}
                checked={style === item}
                onChange={() => onStyle(item)}
                className="mt-0.5 size-4 shrink-0 accent-primary"
              />
              <span className="min-w-0 text-sm">
                <span className="block font-semibold">{label(item)}</span>
                <span className="mt-0.5 block text-muted-foreground">
                  {label(`${item}Desc`)}
                </span>
                <span
                  lang={item === "banglaFormal" ? "bn" : "en"}
                  className="mt-1 block text-xs text-muted-foreground"
                >
                  “{label(`${item}Example`)}”
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <footer className="flex flex-wrap gap-2 border-t border-border pt-4">
          <Button type="submit" disabled={busy} className={actionClass}>
            {busy ? (
              <LoaderCircle aria-hidden className="motion-safe:animate-spin" />
            ) : (
              <MailPlus aria-hidden />
            )}
            {label(busy ? "generating" : hasDraft ? "regenerate" : "generate")}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            className={actionClass}
            onClick={onReset}
          >
            {label("reset")}
          </Button>
        </footer>
      </form>
    </Card>
  )
}

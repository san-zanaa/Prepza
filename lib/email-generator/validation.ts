import {
  fields,
  leaveTypes,
  maxLength,
  type Category,
  type EmailValues,
  type FieldName,
} from "../../data/email-generator/schema.ts"

export type ValidationError =
  | "required"
  | "tooLong"
  | "invalidEmail"
  | "invalidUrl"
  | "invalidDate"
  | "leaveRange"
  | "extensionRange"
  | "leaveChoice"
export type FormErrors = Partial<Record<FieldName, ValidationError>>

export function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000"))
    return null
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
    ? date
    : null
}

export function validRecipient(value: string) {
  const email = value.trim()
  if (!email) return true
  const [local, domain, extra] = email.split("@")
  return Boolean(
    email.length <= 254 &&
    extra === undefined &&
    local.length <= 64 &&
    /^[a-z\d!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z\d!#$%&'*+/=?^_`{|}~-]+)*$/i.test(
      local
    ) &&
    domain &&
    /^[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)+$/i.test(
      domain
    )
  )
}

function validPortfolio(value: string) {
  try {
    const url = new URL(value)
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

export function validateEmail(
  category: Category,
  values: EmailValues
): FormErrors {
  const errors: FormErrors = {}
  for (const field of fields[category]) {
    const { name, kind, required } = field
    const value = values[name]?.trim() ?? ""
    if (!value) {
      if (required) errors[name] = "required"
      continue
    }
    if (value.length > maxLength(field)) errors[name] = "tooLong"
    else if (kind === "date" && !parseDate(value)) errors[name] = "invalidDate"
    else if (kind === "url" && !validPortfolio(value))
      errors[name] = "invalidUrl"
    else if (kind === "email" && !validRecipient(value))
      errors[name] = "invalidEmail"
    else if (kind === "select" && !leaveTypes.some((type) => type === value))
      errors[name] = "leaveChoice"
  }
  if (
    category === "leave" &&
    values.start &&
    values.end &&
    !errors.start &&
    !errors.end &&
    values.end.trim() < values.start.trim()
  ) {
    errors.end = "leaveRange"
  }
  if (
    category === "extension" &&
    values.original &&
    values.requested &&
    !errors.original &&
    !errors.requested &&
    values.requested.trim() <= values.original.trim()
  ) {
    errors.requested = "extensionRange"
  }
  return errors
}

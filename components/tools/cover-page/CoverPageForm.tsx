import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import {
  coverSample,
  fieldLimit,
  formSections,
  isActiveField,
  isDateField,
  isRequiredField,
  type CoverErrors,
  type CoverField,
  type CoverType,
  type CoverValues,
} from "@/lib/cover-page"

type CoverPageFormProps = {
  type: CoverType
  values: CoverValues
  errors: CoverErrors
  logoName: string | undefined
  onFieldChange: (field: CoverField, value: string, invalid: boolean) => void
  onLogoChange: (file: File) => void
  onLogoRemove: () => void
  logoStatus: ReactNode
}

export function CoverPageForm({
  type,
  values,
  errors,
  logoName,
  onFieldChange,
  onLogoChange,
  onLogoRemove,
  logoStatus,
}: CoverPageFormProps) {
  const { language, t } = useTranslations()

  return formSections.map(({ id, fields }) => (
    <fieldset
      key={id}
      className="min-w-0 rounded-xl border border-border bg-surface px-4 pb-4 pt-6 sm:px-5"
    >
      <legend className="legend-inside text-sm font-semibold">
        {t(`cover.section.${id}`)}
      </legend>
      <div className="grid gap-3 pt-2 sm:grid-cols-2">
        {fields
          .filter((field) => isActiveField(field, type))
          .map((field) => {
            const inputId = `cover-${field}`
            const required = isRequiredField(field, type)
            const error = errors[field]
            const date = isDateField(field)

            return (
              <div
                key={field}
                className={
                  fieldLimit(field) === 180 ? "sm:col-span-2" : undefined
                }
              >
                <label
                  htmlFor={inputId}
                  className="mb-1.5 block text-sm font-medium"
                >
                  {t(`cover.field.${field}`)}{" "}
                  <span
                    className="text-xs font-normal text-muted-foreground"
                    aria-hidden={required}
                  >
                    {required ? "*" : t("cover.optional")}
                  </span>
                </label>
                <Input
                className="scroll-mt-52 xl:scroll-mt-20"
                  id={inputId}
                  name={field}
                  type={date ? "date" : "text"}
                  max={date ? "9999-12-31" : undefined}
                  min={date ? "0001-01-01" : undefined}
                  maxLength={date ? undefined : fieldLimit(field)}
                  placeholder={date ? undefined : coverSample[language][field]}
                  value={values[field] ?? ""}
                  required={required}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${inputId}-error` : undefined}
                  onChange={(event) => {
                    const { value, validity } = event.currentTarget
                    onFieldChange(
                      field,
                      value,
                      validity.badInput ||
                        validity.rangeOverflow ||
                        validity.rangeUnderflow
                    )
                  }}
                />
                {error && (
                  <p
                    id={`${inputId}-error`}
                    className="mt-1 text-xs text-destructive"
                  >
                    {t(error)}
                  </p>
                )}
              </div>
            )
          })}

        {id === "institution" && (
          <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
            <span className="text-sm font-medium">
              {t("cover.logo")}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                {t("cover.optional")}
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <label className="relative inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-border px-3 text-sm font-medium focus-within:outline-2 focus-within:outline-ring hover:bg-muted">
                {t(logoName ? "cover.replaceLogo" : "cover.chooseLogo")}
                <input
                  type="file"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                  aria-describedby="cover-logo-hint"
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0]
                    event.currentTarget.value = ""
                    if (file) onLogoChange(file)
                  }}
                />
              </label>
              {logoName && (
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-10"
                  onClick={onLogoRemove}
                >
                  {t("cover.removeLogo")}
                </Button>
              )}
            </div>
            {logoName && <p className="text-xs break-all">{logoName}</p>}
            <p id="cover-logo-hint" className="text-xs text-muted-foreground">
              {t("cover.logoHint")}
            </p>
            {logoStatus}
          </div>
        )}
      </div>
    </fieldset>
  ))
}

import { useId, useState, type ReactNode } from "react"
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import {
  coreSections,
  cvFieldError,
  cvFieldLimit,
  cvOptions,
  cvTemplates,
  CV_SUMMARY_LIMIT,
  extraSections,
  longFields,
  MAX_CV_ENTRIES,
  newCvEntry,
  orderedEducation,
  personalFields,
  sectionFields,
  urlFields,
  type Cv,
  type CvEntry,
  type CvField,
  type CvFields,
  type CvSection,
} from "@/lib/cv-builder"
import { readCvPhoto } from "@/lib/cv-photo"
import { cn } from "@/lib/utils"

const editorInput =
  "min-h-11 w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 aria-invalid:border-destructive disabled:opacity-60"
const wideFields: readonly CvField[] = [
  ...longFields,
  ...urlFields,
  "degree",
  "institution",
  "projectName",
]

function EditorSection({
  title,
  initiallyOpen,
  children,
}: {
  title: string
  initiallyOpen?: boolean
  children: ReactNode
}) {
  return (
    <details
      open={initiallyOpen}
      className="group min-w-0 rounded-xl border border-border bg-surface"
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="flex flex-col gap-4 border-t border-border p-4">
        {children}
      </div>
    </details>
  )
}

function CvInput({
  field,
  fields,
  onChange,
  disabled,
  current,
}: {
  field: CvField
  fields: CvFields
  onChange: (value: string) => void
  disabled?: boolean
  current?: boolean
}) {
  const { t } = useTranslations()
  const id = useId()
  const value = fields[field] ?? ""
  const error = cvFieldError(field, fields, current)
  const options = cvOptions[field]
  const long = longFields.includes(field)
  const control = {
    id,
    name: field,
    disabled,
    value,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  }
  return (
    <div
      className={cn("min-w-0", wideFields.includes(field) && "sm:col-span-2")}
    >
      <label className="mb-1.5 block text-sm font-medium" htmlFor={id}>
        {t(`cv.field.${field}`)}
      </label>
      {options ? (
        <select
          {...control}
          className={editorInput}
          onChange={(event) => onChange(event.currentTarget.value)}
        >
          <option value="">{t("cv.select")}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {t(`cv.option.${option}`)}
            </option>
          ))}
        </select>
      ) : long ? (
        <textarea
          {...control}
          className={cn(editorInput, "resize-y")}
          rows={4}
          maxLength={cvFieldLimit(field)}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      ) : (
        <Input
          {...control}
          type={
            field === "email"
              ? "email"
              : urlFields.includes(field)
                ? "url"
                : field === "start" || field === "end"
                  ? "month"
                  : field === "phone"
                    ? "tel"
                    : "text"
          }
          inputMode={
            field === "year"
              ? "numeric"
              : field === "scale"
                ? "decimal"
                : undefined
          }
          maxLength={cvFieldLimit(field)}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-destructive">
          {t(`cv.validation.${error}`)}
        </p>
      )}
    </div>
  )
}

function CvPhoto({
  cv,
  update,
}: {
  cv: Cv
  update: (changes: Partial<Cv>) => void
}) {
  const { t } = useTranslations()
  const [state, setState] = useState<"ready" | "reading" | "error">("ready")
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3">
      <p className="text-sm font-medium">{t("cv.photo")}</p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-border px-3 text-sm focus-within:outline-2 focus-within:outline-ring hover:bg-muted">
          {t("cv.choosePhoto")}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={state === "reading"}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={async (event) => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ""
              if (!file) return
              setState("reading")
              try {
                const photo = await readCvPhoto(file)
                update({ photo })
                setState("ready")
              } catch {
                setState("error")
              }
            }}
          />
        </label>
        {cv.photo && (
          <Button
            type="button"
            variant="outline"
            className="min-h-10"
            disabled={state === "reading"}
            onClick={() => update({ photo: "", showPhoto: false })}
          >
            {t("cv.removePhoto")}
          </Button>
        )}
      </div>
      <label className="flex min-h-8 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={cv.showPhoto}
          disabled={!cv.photo}
          onChange={(event) =>
            update({ showPhoto: event.currentTarget.checked })
          }
        />
        {t("cv.showPhoto")}
      </label>
      <p className="text-xs text-muted-foreground">{t("cv.photoHint")}</p>
      {state === "reading" && (
        <p role="status" className="text-xs">
          {t("cv.photoReading")}
        </p>
      )}
      {state === "error" && (
        <p role="alert" className="text-xs text-destructive">
          {t("cv.error.photo")}
        </p>
      )}
    </div>
  )
}

function EntrySection({
  section,
  cv,
  update,
}: {
  section: CvSection
  cv: Cv
  update: (changes: Partial<Cv>) => void
}) {
  const { language, t } = useTranslations()
  const stored = cv.sections[section]
  const entries =
    section === "education"
      ? orderedEducation(stored, cv.manualEducation)
      : stored
  function replace(next: CvEntry[], manualEducation = cv.manualEducation) {
    update({ sections: { ...cv.sections, [section]: next }, manualEducation })
  }
  function move(index: number, offset: number) {
    const next = [...entries]
    const [entry] = next.splice(index, 1)
    next.splice(index + offset, 0, entry)
    replace(next, true)
  }
  function updateEntry(id: string, change: (entry: CvEntry) => CvEntry) {
    replace(stored.map((entry) => (entry.id === id ? change(entry) : entry)))
  }
  return (
    <EditorSection title={t(`cv.section.${section}`)}>
      {section === "education" && (
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t("cv.educationOrder")}
          <select
            className={editorInput}
            value={cv.manualEducation ? "manual" : "recent"}
            onChange={(event) => {
              if (event.currentTarget.value === "manual") replace(entries, true)
              else update({ manualEducation: false })
            }}
          >
            <option value="recent">{t("cv.educationRecent")}</option>
            <option value="manual">{t("cv.educationManual")}</option>
          </select>
        </label>
      )}
      {section === "experience" && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t("cv.achievementHint")}
        </p>
      )}
      {section === "references" && (
        <label className="flex min-h-9 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={cv.referencesOnRequest}
            onChange={(event) =>
              update({ referencesOnRequest: event.currentTarget.checked })
            }
          />
          {t("cv.referencesToggle")}
        </label>
      )}
      {!(section === "references" && cv.referencesOnRequest) && (
        <>
          {!entries.length && (
            <p className="text-sm text-muted-foreground">
              {t("cv.emptySection")}
            </p>
          )}
          {entries.map((entry, index) => (
            <fieldset
              key={entry.id}
              className="min-w-0 rounded-lg border border-border p-3"
            >
              <legend className="px-1 text-xs font-medium text-muted-foreground">
                {t("cv.entry").replace(
                  "{number}",
                  localizeNumber(index + 1, language)
                )}
              </legend>
              <div className="mb-2 flex flex-wrap justify-end gap-1">
                {section === "education" && (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-lg"
                      aria-label={t("cv.moveUp")}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                    >
                      <ChevronUp aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-lg"
                      aria-label={t("cv.moveDown")}
                      disabled={index === entries.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ChevronDown aria-hidden />
                    </Button>
                  </>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-9 text-destructive"
                  onClick={() =>
                    replace(stored.filter((item) => item.id !== entry.id))
                  }
                >
                  <Trash2 aria-hidden />
                  {t("cv.remove")}
                </Button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {sectionFields[section].map((field) => (
                  <CvInput
                    key={field}
                    field={field}
                    fields={entry.fields}
                    current={entry.current}
                    disabled={field === "end" && entry.current}
                    onChange={(value) =>
                      updateEntry(entry.id, (previous) => ({
                        ...previous,
                        fields: { ...previous.fields, [field]: value },
                      }))
                    }
                  />
                ))}
                {section === "experience" && (
                  <label className="flex min-h-9 items-center gap-2 text-sm sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={Boolean(entry.current)}
                      onChange={(event) => {
                        const current = event.currentTarget.checked
                        updateEntry(entry.id, (previous) => ({
                          ...previous,
                          current,
                        }))
                      }}
                    />
                    {t("cv.current")}
                  </label>
                )}
              </div>
            </fieldset>
          ))}
          <Button
            type="button"
            variant="outline"
            className="min-h-10 self-start"
            disabled={entries.length >= MAX_CV_ENTRIES}
            onClick={() => replace([...stored, newCvEntry(section)])}
          >
            <Plus aria-hidden />
            {t("cv.addEntry")}
          </Button>
          {entries.length >= MAX_CV_ENTRIES && (
            <p className="text-xs text-muted-foreground">
              {t("cv.entryLimit")}
            </p>
          )}
        </>
      )}
      {extraSections.some((option) => option === section) && (
        <Button
          type="button"
          variant="ghost"
          className="min-h-9 self-start"
          onClick={() =>
            update({ extra: cv.extra.filter((item) => item !== section) })
          }
        >
          {t("cv.hideSection")}
        </Button>
      )}
    </EditorSection>
  )
}

export function CvEditor({
  cv,
  update,
  disabled,
}: {
  cv: Cv
  update: (changes: Partial<Cv>) => void
  disabled: boolean
}) {
  const { t } = useTranslations()
  const templateName = useId()
  return (
    <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-3">
      <legend className="sr-only">{t("cv.editor")}</legend>
      <EditorSection title={t("cv.document")} initiallyOpen>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t("cv.cvTitle")}
          <Input
            name="cvTitle"
            maxLength={100}
            value={cv.title}
            placeholder={t("cv.untitled")}
            onChange={(event) => update({ title: event.currentTarget.value })}
          />
        </label>
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-medium">
            {t("cv.template")}
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {cvTemplates.map((template) => (
              <label key={template} className="relative min-w-0">
                <input
                  type="radio"
                  name={templateName}
                  value={template}
                  checked={cv.template === template}
                  className="peer sr-only"
                  onChange={() => update({ template })}
                />
                <span className="flex h-full cursor-pointer flex-col gap-1 rounded-lg border border-border p-2.5 peer-checked:border-primary peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                  <span className="text-sm font-medium">
                    {t(`cv.template.${template}`)}
                  </span>
                  <span className="text-xs leading-snug text-muted-foreground">
                    {t(`cv.templateHint.${template}`)}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid items-end gap-2 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t("cv.language")}
            <select
              className={editorInput}
              value={cv.language}
              onChange={(event) =>
                update({
                  language: event.currentTarget.value === "bn" ? "bn" : "en",
                })
              }
            >
              <option value="en">{t("cv.language.en")}</option>
              <option value="bn">{t("cv.language.bn")}</option>
            </select>
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={cv.pageNumbers}
              onChange={(event) =>
                update({ pageNumbers: event.currentTarget.checked })
              }
            />
            {t("cv.pageNumbers")}
          </label>
        </div>
      </EditorSection>
      <EditorSection title={t("cv.section.personal")} initiallyOpen>
        <p className="text-xs text-muted-foreground">{t("cv.optionalHint")}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {personalFields.map((field) => (
            <CvInput
              key={field}
              field={field}
              fields={cv.personal}
              onChange={(value) =>
                update({ personal: { ...cv.personal, [field]: value } })
              }
            />
          ))}
        </div>
        <CvPhoto cv={cv} update={update} />
      </EditorSection>
      <EditorSection title={t("cv.section.summary")}>
        <label className="flex flex-col gap-2 text-sm font-medium">
          {t("cv.section.summary")}
          <textarea
            name="summary"
            className={cn(editorInput, "resize-y font-normal")}
            rows={5}
            maxLength={CV_SUMMARY_LIMIT}
            value={cv.summary}
            placeholder={t("cv.summaryHint")}
            onChange={(event) => update({ summary: event.currentTarget.value })}
          />
        </label>
      </EditorSection>
      {[...coreSections, ...cv.extra].map((section) => (
        <EntrySection key={section} section={section} cv={cv} update={update} />
      ))}
      <EditorSection title={t("cv.optionalSections")}>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t("cv.chooseSection")}
          <select
            className={editorInput}
            value=""
            onChange={(event) => {
              const section = extraSections.find(
                (option) => option === event.currentTarget.value
              )
              if (section) update({ extra: [...cv.extra, section] })
            }}
          >
            <option value="">{t("cv.select")}</option>
            {extraSections
              .filter((section) => !cv.extra.includes(section))
              .map((section) => (
                <option key={section} value={section}>
                  {t(`cv.section.${section}`)}
                </option>
              ))}
          </select>
        </label>
        <p className="text-xs text-muted-foreground">
          {t("cv.hiddenSectionHint")}
        </p>
      </EditorSection>
    </fieldset>
  )
}

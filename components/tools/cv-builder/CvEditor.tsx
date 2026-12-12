import { useId, useState } from "react"
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  EditorSection,
  editorInputClass,
} from "@/components/ui/editor-section"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import {
  activeSections,
  atsTemplates,
  cvFieldError,
  cvFieldLimit,
  cvOptions,
  cvTemplates,
  CV_SUMMARY_LIMIT,
  disableSection,
  enableSection,
  extraSections,
  longFields,
  MAX_CV_ENTRIES,
  moveSection,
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

const wideFields: readonly CvField[] = [
  ...longFields,
  ...urlFields,
  "degree",
  "institution",
  "projectName",
]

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
          className={editorInputClass}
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
          className={cn(editorInputClass, "resize-y")}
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

function TemplatePicker({ cv, update }: { cv: Cv; update: (c: Partial<Cv>) => void }) {
  const { t } = useTranslations()
  const name = useId()
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-medium">{t("cv.template")}</legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cvTemplates.map((template) => {
          const ats = atsTemplates.includes(template)
          return (
            <label key={template} className="relative min-w-0">
              <input
                type="radio"
                name={name}
                value={template}
                checked={cv.template === template}
                className="peer sr-only"
                onChange={() => update({ template })}
              />
              <span className="flex h-full cursor-pointer flex-col gap-1 rounded-lg border border-border p-2.5 peer-checked:border-primary peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                <span className="flex min-h-[3.75rem] flex-col items-start gap-1">
                  <span className="min-h-10 w-full break-words text-sm font-medium">
                    {t(`cv.template.${template}`)}
                  </span>
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[0.65rem] font-semibold",
                      ats
                        ? "bg-positive/15 text-positive"
                        : "bg-muted text-muted-foreground"
                    )}
                    title={t(ats ? "cv.atsHint" : "cv.decorativeHint")}
                  >
                    {t(ats ? "cv.ats" : "cv.decorative")}
                  </span>
                </span>
                <span className="text-xs leading-snug text-muted-foreground">
                  {t(`cv.templateHint.${template}`)}
                </span>
              </span>
            </label>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t("tpl.atsNote")}</p>
    </fieldset>
  )
}

function SectionsPanel({
  cv,
  update,
}: {
  cv: Cv
  update: (changes: Partial<Cv>) => void
}) {
  const { language, t } = useTranslations()
  const order = activeSections(cv)
  const hidden = extraSections.filter(
    (section) => !order.some((active) => active === section)
  )
  const coreHidden = (["education", "skills", "projects", "experience", "references"] as const).filter(
    (section) => !order.some((active) => active === section)
  )
  const addable = [...coreHidden, ...hidden]

  return (
    <EditorSection title={t("cv.sectionsPanel")} initiallyOpen>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {t("cv.sectionsHint")}
      </p>
      {!order.length && (
        <p className="text-sm text-muted-foreground">{t("cv.sectionsEmpty")}</p>
      )}
      <ul className="flex flex-col gap-2">
        {order.map((section, index) => (
          <li
            key={section}
            className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background p-2.5"
          >
            <span className="min-w-0 flex-1 text-sm font-medium">
              {t(`cv.section.${section}`)}
              <span className="ml-2 text-xs font-normal text-muted-foreground">
                {localizeNumber(index + 1, language)}
              </span>
            </span>
            <span className="flex gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label={`${t("cv.moveUp")} — ${t(`cv.section.${section}`)}`}
                disabled={index === 0}
                onClick={() => update(moveSection(cv, index, -1))}
              >
                <ChevronUp aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label={`${t("cv.moveDown")} — ${t(`cv.section.${section}`)}`}
                disabled={index === order.length - 1}
                onClick={() => update(moveSection(cv, index, 1))}
              >
                <ChevronDown aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="min-h-9"
                onClick={() => update(disableSection(cv, section))}
              >
                {t("cv.hideSection")}
              </Button>
            </span>
          </li>
        ))}
      </ul>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {t("cv.chooseSection")}
        <select
          className={editorInputClass}
          value=""
          onChange={(event) => {
            const section = addable.find(
              (option) => option === event.currentTarget.value
            )
            if (section) update(enableSection(cv, section))
          }}
        >
          <option value="">{t("cv.select")}</option>
          {addable.map((section) => (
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
  )
}

function SectionHeadingInput({
  cv,
  section,
  update,
}: {
  cv: Cv
  section: CvSection
  update: (changes: Partial<Cv>) => void
}) {
  const { t } = useTranslations()
  const id = useId()
  const fallback = t(`cv.section.${section}`)
  const value = cv.headings[section] ?? ""
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor={id}>
      {t("cv.sectionHeading")}
      <input
        id={id}
        name={`heading-${section}`}
        className={editorInputClass}
        maxLength={80}
        value={value}
        placeholder={fallback}
        onChange={(event) =>
          update({
            headings: { ...cv.headings, [section]: event.currentTarget.value },
          })
        }
      />
      <span className="text-xs font-normal text-muted-foreground">
        {t("cv.sectionHeadingHint")}
      </span>
    </label>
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
    replace(next, section === "education" ? true : manualEducation)
  }
  function updateEntry(id: string, change: (entry: CvEntry) => CvEntry) {
    replace(stored.map((entry) => (entry.id === id ? change(entry) : entry)))
  }
  const manualEducation = cv.manualEducation
  return (
    <EditorSection title={t(`cv.section.${section}`)}>
      <SectionHeadingInput cv={cv} section={section} update={update} />
      {section === "education" && (
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t("cv.educationOrder")}
          <select
            className={editorInputClass}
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
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-lg"
                  aria-label={`${t("cv.moveUp")} — ${t("cv.entry").replace("{number}", localizeNumber(index + 1, language))}`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ChevronUp aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-lg"
                  aria-label={`${t("cv.moveDown")} — ${t("cv.entry").replace("{number}", localizeNumber(index + 1, language))}`}
                  disabled={index === entries.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ChevronDown aria-hidden />
                </Button>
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
    </EditorSection>
  )
}

const tipKeys = [
  "cv.tip.summary",
  "cv.tip.entry",
  "cv.tip.project",
  "cv.tip.skills",
  "cv.tip.education",
] as const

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
  const sections = activeSections(cv)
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
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t("cv.targetPosition")}
          <Input
            name="targetPosition"
            maxLength={120}
            value={cv.targetPosition}
            placeholder={t("cv.targetPosition")}
            onChange={(event) =>
              update({ targetPosition: event.currentTarget.value })
            }
          />
        </label>
        <p className="text-xs text-muted-foreground">
          {t("cv.documentType")}: {t(`cv.docKind.${cv.docKind}`)}
        </p>
        <TemplatePicker cv={cv} update={update} />
        <div className="grid items-end gap-2 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t("cv.language")}
            <select
              className={editorInputClass}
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

      <SectionsPanel cv={cv} update={update} />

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

      <EditorSection title={t("cv.section.summary")} initiallyOpen>
        <label className="flex flex-col gap-2 text-sm font-medium">
          {t("cv.section.summary")}
          <textarea
            name="summary"
            className={cn(editorInputClass, "resize-y font-normal")}
            rows={5}
            maxLength={CV_SUMMARY_LIMIT}
            value={cv.summary}
            placeholder={t("cv.summaryHint")}
            onChange={(event) => update({ summary: event.currentTarget.value })}
          />
        </label>
        <details className="rounded-lg border border-border bg-background">
          <summary className="cursor-pointer px-3 py-2 text-sm font-medium">
            {t("cv.tips")}
          </summary>
          <ul className="list-disc space-y-1.5 px-6 pb-3 pt-1 text-xs leading-relaxed text-muted-foreground">
            {tipKeys.map((key) => (
              <li key={key}>{t(key)}</li>
            ))}
          </ul>
        </details>
      </EditorSection>

      {sections.map((section) => (
        <EntrySection key={section} section={section} cv={cv} update={update} />
      ))}
    </fieldset>
  )
}

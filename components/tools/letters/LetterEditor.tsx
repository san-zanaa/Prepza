import { useId } from "react"
import { Plus, Sparkles, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  EditorSection,
  editorInputClass,
} from "@/components/ui/editor-section"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber, type TranslationKey } from "@/data/translations"
import {
  letterFieldError,
  letterFields,
  letterStylesFor,
  letterTemplates,
  type Letter,
  type LetterField,
  type LetterKind,
  type LetterStyle,
  type LetterTemplate,
} from "@/lib/letters"
import { cn } from "@/lib/utils"

/** Fields that hold sentences rather than single words. */
const longFields: readonly LetterField[] = [
  "relevantExperience",
  "qualifications",
  "interestReason",
  "achievement",
  "additionalMessage",
  "additionalInfo",
  "additionalContext",
  "reason",
  "strengths",
  "achievements",
]

const tipKeys: Record<LetterKind, TranslationKey> = {
  cover: "letter.tip.cover",
  "job-application": "letter.tip.jobApplication",
  resignation: "letter.tip.resignation",
  reference: "letter.tip.reference",
}

function LetterInput({
  field,
  value,
  onChange,
}: {
  field: LetterField
  value: string
  onChange: (value: string) => void
}) {
  const { t } = useTranslations()
  const id = useId()
  const error = letterFieldError(field, value)
  const long = longFields.includes(field)
  const type =
    field === "email" || field === "applicantEmail" || field === "refereeEmail"
      ? "email"
      : field === "phone" ||
          field === "applicantPhone" ||
          field === "refereePhone"
        ? "tel"
        : field === "resignationDate" || field === "lastWorkingDay"
          ? "date"
          : "text"
  const control = {
    id,
    name: field,
    value,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  }
  return (
    <div className="min-w-0">
      <label className="mb-1.5 block text-sm font-medium" htmlFor={id}>
        {t(`letter.field.${field}`)}
      </label>
      {long ? (
        <textarea
          {...control}
          className={cn(editorInputClass, "resize-y")}
          rows={3}
          maxLength={600}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      ) : (
        <Input
          {...control}
          type={type}
          maxLength={200}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-destructive">
          {t(error)}
        </p>
      )}
    </div>
  )
}

export function LetterEditor({
  letter,
  update,
  regenerate,
  hideDetails = false,
}: {
  letter: Letter
  update: (changes: Partial<Letter>) => void
  regenerate: () => void
  hideDetails?: boolean
}) {
  const { language, t } = useTranslations()
  const titleId = useId()
  const dateId = useId()
  const subjectId = useId()
  const signoffId = useId()
  const styles = letterStylesFor[letter.kind]

  function setStyle(style: LetterStyle) {
    // A Bangla-formal letter is written in Bangla, so follow the style.
    update(style === "banglaFormal" ? { style, language: "bn" } : { style })
  }

  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="sr-only">{t("letter.settings")}</legend>

      <EditorSection title={t("letter.settings")} initiallyOpen>
        <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor={titleId}>
          {t("letter.docTitle")}
          <Input
            id={titleId}
            name="letterTitle"
            maxLength={100}
            value={letter.title}
            onChange={(event) => update({ title: event.currentTarget.value })}
          />
          <span className="text-xs font-normal text-muted-foreground">
            {t("letter.docTitleHint")}
          </span>
        </label>

        <div className="grid items-end gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor={dateId}>
            {t("letter.field.date")}
            <Input
              id={dateId}
              name="letterDate"
              type="date"
              value={letter.date}
              onChange={(event) => update({ date: event.currentTarget.value })}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t("cv.language")}
            <select
              className={editorInputClass}
              value={letter.language}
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
        </div>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t("letter.template")}
          <select
            className={editorInputClass}
            value={letter.template}
            onChange={(event) =>
              update({ template: event.currentTarget.value as LetterTemplate })
            }
          >
            {letterTemplates.map((template) => (
              <option key={template} value={template}>
                {t(`letter.template.${template}`)}
              </option>
            ))}
          </select>
          <span className="text-xs font-normal text-muted-foreground">
            {t(`letter.templateHint.${letter.template}`)}
          </span>
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t("letter.style")}
          <select
            className={editorInputClass}
            value={letter.style}
            onChange={(event) => setStyle(event.currentTarget.value as LetterStyle)}
          >
            {styles.map((style) => (
              <option key={style} value={style}>
                {t(`letter.style.${style}`)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor={subjectId}>
          {t("letter.subject")}
          <Input
            id={subjectId}
            name="letterSubject"
            maxLength={200}
            value={letter.subject}
            onChange={(event) => update({ subject: event.currentTarget.value })}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor={signoffId}>
          {t("letter.signoff")}
          <Input
            id={signoffId}
            name="letterSignoff"
            maxLength={80}
            value={letter.signoff}
            onChange={(event) => update({ signoff: event.currentTarget.value })}
          />
        </label>
      </EditorSection>

      {!hideDetails && <EditorSection title={t("letter.details")}>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t("letter.detailsHint")}
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {letterFields[letter.kind].map((field) => (
            <LetterInput
              key={field}
              field={field}
              value={letter.fields[field] ?? ""}
              onChange={(value) =>
                update({ fields: { ...letter.fields, [field]: value } })
              }
            />
          ))}
        </div>
      </EditorSection>}

      <EditorSection title={t("letter.body")} initiallyOpen>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t("letter.bodyHint")}
        </p>
        <Button
          type="button"
          variant="secondary"
          className="min-h-10 self-start"
          onClick={regenerate}
        >
          <Sparkles aria-hidden />
          {t("letter.generate")}
        </Button>

        {!letter.paragraphs.length && (
          <p className="text-sm text-muted-foreground">
            {t("letter.emptyPreview")}
          </p>
        )}
        {letter.paragraphs.map((paragraph, index) => (
          <ParagraphEditor
            key={paragraph.id}
            paragraphId={paragraph.id}
            label={t(paragraph.label)}
            number={localizeNumber(index + 1, language)}
            text={paragraph.text}
            onChange={(text) =>
              update({
                paragraphs: letter.paragraphs.map((item) =>
                  item.id === paragraph.id ? { ...item, text } : item
                ),
              })
            }
            onRemove={() =>
              update({
                paragraphs: letter.paragraphs.filter(
                  (item) => item.id !== paragraph.id
                ),
              })
            }
          />
        ))}
        <Button
          type="button"
          variant="outline"
          className="min-h-10 self-start"
          onClick={() =>
            update({
              paragraphs: [
                ...letter.paragraphs,
                {
                  id: crypto.randomUUID(),
                  label: "letter.para.custom",
                  text: "",
                },
              ],
            })
          }
        >
          <Plus aria-hidden />
          {t("letter.addParagraph")}
        </Button>
      </EditorSection>

      {!hideDetails && <details className="rounded-xl border border-border bg-surface">
        <summary className="cursor-pointer rounded-xl px-4 py-3 text-sm font-medium">
          {t("letter.tips")}
        </summary>
        <p className="border-t border-border px-4 py-3 text-sm leading-relaxed text-muted-foreground">
          {t(tipKeys[letter.kind])}
        </p>
      </details>}
    </fieldset>
  )
}

function ParagraphEditor({
  paragraphId,
  label,
  number,
  text,
  onChange,
  onRemove,
}: {
  paragraphId: string
  label: string
  number: string
  text: string
  onChange: (text: string) => void
  onRemove: () => void
}) {
  const { t } = useTranslations()
  const id = useId()
  return (
    <div className="min-w-0 rounded-lg border border-border p-3">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
          {label} · {number}
        </label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="min-h-9 text-destructive"
          onClick={onRemove}
        >
          <Trash2 aria-hidden />
          {t("letter.removeParagraph")}
        </Button>
      </div>
      <textarea
        id={id}
        name={`paragraph-${paragraphId}`}
        className={cn(editorInputClass, "resize-y")}
        rows={3}
        maxLength={1200}
        value={text}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    </div>
  )
}

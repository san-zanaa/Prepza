"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Download,
  Eye,
  FileSignature,
  RotateCcw,
  ShieldCheck,
} from "lucide-react"

import { CoverPageForm } from "@/components/tools/cover-page/CoverPageForm"
import { CoverPagePreview } from "@/components/tools/cover-page/CoverPagePreview"
import { CoverTemplateGallery } from "@/components/tools/cover-page/CoverTemplateGallery"
import { PdfPreview } from "@/components/shared/PdfPreview"
import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import type { TranslationKey } from "@/data/translations"
import {
  coverSample,
  coverTypes,
  defaultTemplates,
  getCoverContent,
  validateCover,
  type CoverField,
  type CoverType,
  type CoverValues,
} from "@/lib/cover-page"
import { readCoverLogo } from "@/lib/cover-page-renderer"
import { downloadBlob } from "@/lib/photo-maker"
import { cn } from "@/lib/utils"

const tool = getTool("cover-page")
const choiceClass =
  "block h-full cursor-pointer rounded-lg border border-border bg-background px-3 py-2.5 peer-checked:border-primary peer-checked:bg-accent peer-checked:text-accent-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-ring"

export function CoverPageTool() {
  const { language, t } = useTranslations()
  const [type, setType] = useState<CoverType>("assignment")
  const [templates, setTemplates] = useState(defaultTemplates)
  const [values, setValues] = useState<CoverValues>({})
  const [invalidDates, setInvalidDates] = useState<
    Partial<Record<CoverField, boolean>>
  >({})
  const [showErrors, setShowErrors] = useState(false)
  const [logo, setLogo] = useState<{
    name: string
    image: HTMLCanvasElement
  } | null>(null)
  const [logoError, setLogoError] = useState<TranslationKey | null>(null)
  const [notice, setNotice] = useState<{
    message: TranslationKey
    error: boolean
  } | null>(null)
  const [busy, setBusy] = useState<"logo" | "export" | null>(null)
  const [view, setView] = useState<"edit" | "preview">("edit")
  const [coverPdf, setCoverPdf] = useState<{
    url: string
    name: string
  } | null>(null)
  const [showPdf, setShowPdf] = useState(false)

  // Revoke the generated PDF object URL when it is replaced or on unmount.
  useEffect(
    () => () => {
      if (coverPdf) URL.revokeObjectURL(coverPdf.url)
    },
    [coverPdf]
  )
  const template = templates[type]
  const content = useMemo(
    () => getCoverContent(values, type, language, t),
    [values, type, language, t]
  )
  const errors = showErrors ? validateCover(values, type, invalidDates) : {}
  const hasData =
    Boolean(logo) ||
    Object.values(values).some(Boolean) ||
    Object.values(invalidDates).some(Boolean)

  function changeField(field: CoverField, value: string, invalid: boolean) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setInvalidDates((previous) => ({ ...previous, [field]: invalid }))
    setNotice(null)
  }

  async function changeLogo(file: File) {
    setBusy("logo")
    setLogoError(null)
    setNotice(null)
    try {
      const result = await readCoverLogo(file)
      if (result.logo) setLogo({ name: file.name, image: result.logo })
      else setLogoError(result.error)
    } catch {
      setLogoError("cover.error.logoRead")
    } finally {
      setBusy(null)
    }
  }

  function removeLogo() {
    setLogo(null)
    setLogoError(null)
    setNotice(null)
  }

  function reset(resetDesign: boolean) {
    if (hasData && !window.confirm(t("cover.confirmClear"))) return
    setValues({})
    setInvalidDates({})
    setShowErrors(false)
    setCoverPdf(null)
    setShowPdf(false)
    removeLogo()
    if (resetDesign) {
      setType("assignment")
      setTemplates(defaultTemplates)
      setView("edit")
    }
  }

  function loadSample() {
    if (hasData && !window.confirm(t("cover.confirmSample"))) return
    setValues(coverSample[language])
    setInvalidDates({})
    setShowErrors(false)
    setNotice(null)
  }

  async function exportPdf(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const detectedDates = { ...invalidDates }
    for (const field of ["submissionDate", "experimentDate"] as const) {
      const input = event.currentTarget.elements.namedItem(field)
      if (input instanceof HTMLInputElement && input.validity.badInput)
        detectedDates[field] = true
    }
    const invalidFields = validateCover(values, type, detectedDates)
    const first = Object.keys(invalidFields)[0]
    if (first) {
      setView("edit")
      setInvalidDates(detectedDates)
      setShowErrors(true)
      setNotice({ message: "cover.error.form", error: true })
      requestAnimationFrame(() =>
        document.getElementById(`cover-${first}`)?.focus()
      )
      return
    }

    setBusy("export")
    setNotice(null)
    try {
      const { coverPdfFilename, createCoverPdf } = await import(
        "@/lib/cover-page-pdf"
      )
      const blob = await createCoverPdf(content, template, logo?.image ?? null)
      if (!blob) {
        setNotice({ message: "cover.error.overflow", error: true })
        return
      }
      const name = coverPdfFilename(type)
      downloadBlob(blob, name)
      setCoverPdf({ url: URL.createObjectURL(blob), name })
      setShowPdf(true)
      setNotice({ message: "cover.exported", error: false })
    } catch {
      setNotice({ message: "cover.error.export", error: true })
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Link
          href="/tools"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("common.backToDashboard")}
        </Link>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
            <FileSignature className="size-5" aria-hidden />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight">
            {tool.name[language]}
          </h1>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {tool.description[language]}
        </p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
          {t("cover.privacy")}
        </p>
      </header>

      <form
        noValidate
        onSubmit={exportPdf}
        className="flex min-w-0 flex-col gap-5"
      >
        <div className="flex flex-col gap-2 rounded-lg border-b border-border bg-background py-2 max-xl:sticky max-xl:top-16 max-xl:z-10">
          <div className="flex flex-wrap items-center gap-2 pl-[5px]">
            <Button
              type="submit"
              disabled={Boolean(busy)}
              className="min-h-11 whitespace-normal"
            >
              <Download aria-hidden />
              {t(busy === "export" ? "cover.exporting" : "cover.download")}
            </Button>
            {coverPdf && (
              <Button
                type="button"
                variant="outline"
                disabled={Boolean(busy)}
                aria-pressed={showPdf}
                onClick={() => setShowPdf((value) => !value)}
                className="min-h-11 whitespace-normal"
              >
                <Eye aria-hidden />
                {t(showPdf ? "pdfPreview.hide" : "pdfPreview.preview")}
              </Button>
            )}
            <div
              role="group"
              aria-label={t("cover.workspace")}
              className="flex gap-1 rounded-lg bg-muted p-1 xl:hidden"
            >
              {(["edit", "preview"] as const).map((mode) => (
                <Button
                  key={mode}
                  type="button"
                  variant={view === mode ? "outline" : "ghost"}
                  aria-pressed={view === mode}
                  onClick={() => setView(mode)}
                  className="min-h-9"
                >
                  {t(`cover.${mode}`)}
                </Button>
              ))}
            </div>
          </div>
          {busy === "export" && (
            <span className="sr-only" role="status">
              {t("cover.exporting")}
            </span>
          )}
          {notice && (
            <p
              role={notice.error ? "alert" : "status"}
              className={cn(
                "text-sm",
                notice.error ? "text-destructive" : "text-positive"
              )}
            >
              {t(notice.message)}
            </p>
          )}
        </div>

        <div className="grid min-w-0 items-start gap-5 xl:grid-cols-2">
          <fieldset
            disabled={Boolean(busy)}
            className={cn(
              "min-w-0 flex-col gap-5",
              view === "edit" ? "flex" : "hidden xl:flex"
            )}
          >
            <legend className="sr-only">{t("cover.edit")}</legend>
            <fieldset className="min-w-0 rounded-xl border border-border bg-surface px-4 pb-4 pt-6 sm:px-5">
              <legend className="legend-inside text-sm font-semibold">
                {t("cover.documentType")}
              </legend>
              <div className="grid gap-2 pt-2 sm:grid-cols-2">
                {coverTypes.map((option) => (
                  <label key={option} className="relative min-w-0">
                    <input
                      className="peer sr-only"
                      type="radio"
                      name="cover-type"
                      checked={type === option}
                      onChange={() => {
                        setType(option)
                        setNotice(null)
                        setShowErrors(false)
                      }}
                    />
                    <span className={cn(choiceClass, "text-sm font-medium")}>
                      {t(`cover.type.${option}`)}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <CoverTemplateGallery
              type={type}
              selected={template}
              onSelect={(option) => {
                setTemplates((previous) => ({ ...previous, [type]: option }))
                setNotice(null)
              }}
            />

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                className="min-h-10"
                onClick={loadSample}
              >
                {t("cover.sample")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-10"
                onClick={() => reset(true)}
              >
                <RotateCcw aria-hidden />
                {t("cover.reset")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="min-h-10 text-destructive"
                disabled={!hasData}
                onClick={() => reset(false)}
              >
                {t("cover.clear")}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {t("cover.requiredHint")}
            </p>
            <CoverPageForm
              type={type}
              values={values}
              errors={errors}
              logoName={logo?.name}
              onFieldChange={changeField}
              onLogoChange={changeLogo}
              onLogoRemove={removeLogo}
              logoStatus={
                busy === "logo" ? (
                  <p role="status" className="text-xs text-muted-foreground">
                    {t("cover.readingLogo")}
                  </p>
                ) : (
                  logoError && (
                    <p role="alert" className="text-xs text-destructive">
                      {t(logoError)}
                    </p>
                  )
                )
              }
            />
          </fieldset>

          <CoverPagePreview
            content={content}
            template={template}
            logo={logo?.image ?? null}
            className={cn(
              "min-w-0 xl:sticky xl:top-20",
              view === "edit" && "hidden xl:block"
            )}
          />
        </div>
      </form>

      {coverPdf && showPdf && (
        <PdfPreview
          source={coverPdf.url}
          title={coverPdf.name}
          className="min-w-0"
        />
      )}
    </div>
  )
}

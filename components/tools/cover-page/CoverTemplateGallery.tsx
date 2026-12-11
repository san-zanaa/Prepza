import { useEffect, useRef, useState } from "react"
import { Check } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import {
  coverSample,
  coverTemplatesByType,
  getCoverContent,
  type CoverTemplate,
  type CoverType,
} from "@/lib/cover-page"
import { a4, loadCoverFonts, renderCover } from "@/lib/cover-page-renderer"
import { cn } from "@/lib/utils"

type GalleryProps = {
  type: CoverType
  selected: CoverTemplate
  onSelect: (template: CoverTemplate) => void
}

export function CoverTemplateGallery({
  type,
  selected,
  onSelect,
}: GalleryProps) {
  const { language, t } = useTranslations()
  const options = coverTemplatesByType[type]
  const thumbnails = useRef<Partial<Record<CoverTemplate, HTMLCanvasElement>>>(
    {}
  )
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const sample = getCoverContent(coverSample[language], type, language, t)
    let active = true
    loadCoverFonts(sample)
      .then(() => {
        if (!active) return
        const rendered = options
          .map((option) => {
            const canvas = thumbnails.current[option]
            return canvas && renderCover(canvas, sample, option, null, 32)
          })
          .every(Boolean)
        setFailed(!rendered)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [language, options, t, type])

  return (
    <fieldset
      aria-describedby="cover-gallery-hint"
      className="@container min-w-0 rounded-xl border border-border bg-surface px-3 pb-4 pt-4 sm:px-4"
    >
      <legend className="legend-inside text-sm font-semibold">
        {t(`cover.templateCollection.${type}`)}
      </legend>
      <p
        id="cover-gallery-hint"
        className="mb-3 pt-1 text-xs leading-relaxed text-muted-foreground"
      >
        {t("cover.templateInstruction")}
      </p>
      {failed && (
        <p role="status" className="mb-3 text-xs text-muted-foreground">
          {t("cover.templatePreviewsError")}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2.5 @min-[29rem]:grid-cols-3">
        {options.map((option) => {
          const id = `cover-gallery-${option}`
          const checked = selected === option
          return (
            <label key={option} className="relative min-w-0">
              <input
                className="peer sr-only"
                type="radio"
                name="cover-template"
                value={option}
                checked={checked}
                aria-labelledby={id}
                aria-describedby={`${id}-description`}
                onChange={() => onSelect(option)}
              />
              <span
                className={cn(
                  "flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring hover:border-primary/65",
                  checked
                    ? "border-primary bg-accent"
                    : "border-border bg-background"
                )}
              >
                <span className="relative flex h-32 items-center justify-center overflow-hidden border-b border-border bg-muted/75 px-1 py-2.5 @min-[29rem]:h-36">
                  <canvas
                    ref={(node) => {
                      if (node) thumbnails.current[option] = node
                      else delete thumbnails.current[option]
                    }}
                    aria-hidden="true"
                    style={{ aspectRatio: `${a4.widthMm} / ${a4.heightMm}` }}
                    className="block h-full w-auto bg-white shadow-sm ring-1 ring-black/10"
                  />
                  {checked && (
                    <span className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="flex flex-col gap-1 px-2.5 py-2.5">
                  <span id={id} className="text-sm leading-snug font-semibold">
                    {t(`cover.template.${option}`)}
                  </span>
                  <span
                    id={`${id}-description`}
                    className="text-xs leading-snug text-muted-foreground"
                  >
                    {t(`cover.templateHint.${option}`)}
                  </span>
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

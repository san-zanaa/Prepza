import { useEffect, useRef, useState } from "react"

import { useTranslations } from "@/contexts/PreferencesContext"
import type { CoverContent, CoverTemplate } from "@/lib/cover-page"
import { a4, loadCoverFonts, renderCover } from "@/lib/cover-page-renderer"

type PreviewProps = {
  content: CoverContent
  template: CoverTemplate
  logo: HTMLCanvasElement | null
  className?: string
}

export function CoverPagePreview({
  content,
  template,
  logo,
  className,
}: PreviewProps) {
  const { t } = useTranslations()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState<
    "cover.error.overflow" | "cover.error.preview" | null
  >(null)

  useEffect(() => {
    const target = canvas.current
    if (!target) return
    let cancelled = false

    loadCoverFonts(content)
      .then(() => {
        if (cancelled) return
        setError(
          renderCover(target, content, template, logo, 120)
            ? null
            : "cover.error.overflow"
        )
      })
      .catch(() => {
        if (!cancelled) setError("cover.error.preview")
      })

    return () => {
      cancelled = true
    }
  }, [content, template, logo])

  return (
    <section aria-labelledby="cover-preview-heading" className={className}>
      <div className="rounded-xl border border-border bg-muted p-3 sm:p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <div>
            <h2 id="cover-preview-heading" className="text-sm font-semibold">
              {t("cover.livePreview")}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t(`cover.template.${template}`)}
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            {t("cover.paperSize")}
          </span>
        </div>
        {error && (
          <p className="mb-3 text-sm text-destructive" role="status">
            {t(error)}
          </p>
        )}
        <canvas
          ref={canvas}
          aria-hidden="true"
          style={{ aspectRatio: `${a4.widthMm} / ${a4.heightMm}` }}
          className="mx-auto block w-full max-w-[32rem] bg-white shadow-sm ring-1 ring-black/10 xl:max-w-[min(32rem,calc(70.7svh_-_8.5rem))]"
        />
        <article className="sr-only">
          <p>{content.institution}</p>
          {content.department && <p>{content.department}</p>}
          {logo && <p>{t("cover.logo")}</p>}
          <h3>{content.kind}</h3>
          {content.number && <p>{content.number}</p>}
          {content.topic && <p>{content.topic}</p>}
          {content.course.map((row, index) => (
            <p key={index}>{row}</p>
          ))}
          {[content.teacher, content.student].map((person) => (
            <section key={person.label}>
              <h4>{person.label}</h4>
              {person.name && <p>{person.name}</p>}
              {person.details.map((detail, index) => (
                <p key={index}>{detail}</p>
              ))}
            </section>
          ))}
          {content.submission.map((row, index) => (
            <p key={index}>{row}</p>
          ))}
        </article>
      </div>
    </section>
  )
}

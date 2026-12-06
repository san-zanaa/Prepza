"use client"

import { createElement, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import {
  atsTemplates,
  blankCv,
  type Cv,
  type CvTemplate,
} from "@/lib/cv-builder"
import { cvDocument, type CvBlock } from "@/lib/cv-document"
import { sampleCvFor } from "@/lib/cv-sample"
import { readCvDraft, writeCvDraft } from "@/lib/cv-storage"
import { readLanguage } from "@/lib/storage"
import { cn } from "@/lib/utils"
import type { Language } from "@/types"

const A4_WIDTH = (210 * 96) / 25.4
const THUMB_WIDTH = 176
const THUMB_HEIGHT = Math.round((THUMB_WIDTH * 297) / 210)
const scale = THUMB_WIDTH / A4_WIDTH

const galleryTemplates: readonly CvTemplate[] = [
  "classic",
  "modern",
  "executive",
  "academic",
  "student",
  "fresh",
  "corporate",
  "monochrome",
]

const blockTags = {
  name: "h1",
  section: "h2",
  entry: "h3",
  lead: "p",
  contact: "p",
  detail: "p",
  paragraph: "p",
  bullet: "p",
  sample: "p",
  subject: "p",
  signoff: "p",
} as const satisfies Record<CvBlock["kind"], keyof HTMLElementTagNameMap>

function BlockNode({ block }: { block: CvBlock }) {
  return createElement(
    blockTags[block.kind],
    { className: `cv-block cv-${block.kind}` },
    block.parts.map((part, index) =>
      part.href
        ? createElement(
            "a",
            {
              key: index,
              href: part.href,
              target: "_blank",
              rel: "noopener noreferrer",
            },
            part.text
          )
        : createElement("span", { key: index }, part.text)
    )
  )
}

/** Scaled-down, real A4 rendering of a template so the cards show true layouts. */
function TemplateThumb({
  template,
  blocks,
  language,
}: {
  template: CvTemplate
  blocks: CvBlock[]
  language: Language
}) {
  return (
    <div
      aria-hidden
      className="relative overflow-hidden rounded-lg border border-border bg-white"
      style={{ width: THUMB_WIDTH, height: THUMB_HEIGHT }}
    >
      <article
        className={`cv-paper cv-paper-${template}`}
        lang={language}
        style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}
      >
        <div className="cv-paper-content">
          {blocks.map((block, index) => (
            <BlockNode key={index} block={block} />
          ))}
        </div>
      </article>
    </div>
  )
}

export function TemplatesGallery({ userId }: { userId: string | null }) {
  const { language, t } = useTranslations()
  const router = useRouter()
  const [current, setCurrent] = useState<Cv | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    queueMicrotask(() => {
      if (!active) return
      try {
        setCurrent(readCvDraft(userId ?? "guest")?.cv ?? null)
      } catch {
        setCurrent(null)
      }
    })
    return () => {
      active = false
    }
  }, [userId])

  const blocks = useMemo(() => {
    const sample = sampleCvFor(language, "cv")
    return cvDocument({ ...sample, sample: false })
  }, [language])

  function selectTemplate(template: CvTemplate) {
    try {
      const draft = readCvDraft(userId ?? "guest") ?? {
        cv: blankCv(readLanguage(), "cv"),
        source: null,
        dirty: false,
      }
      writeCvDraft(userId ?? "guest", {
        ...draft,
        cv: { ...draft.cv, template },
        dirty: true,
      })
      router.push(`/cv-builder/${draft.cv.docKind}`)
    } catch {
      setNotice(t("cv.draftError"))
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <header className="flex max-w-3xl flex-col gap-2">
        <Link
          href="/cv-builder"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("suite.back")}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("tpl.title")}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t("tpl.intro")}
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t("tpl.atsNote")}
        </p>
        {notice && (
          <p role="alert" className="text-sm text-destructive">
            {notice}
          </p>
        )}
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {galleryTemplates.map((template) => {
          const ats = atsTemplates.includes(template)
          const inUse = current?.template === template
          return (
            <div
              key={template}
              className={cn(
                "flex min-w-0 flex-col gap-3 rounded-xl border bg-surface p-4 shadow-[var(--shadow-card)] transition-colors",
                inUse ? "border-primary" : "border-border"
              )}
            >
              <div className="flex justify-center">
                <TemplateThumb template={template} blocks={blocks} language={language} />
              </div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base leading-snug font-semibold tracking-tight">
                  {t(`cv.template.${template}`)}
                </h2>
                <span
                  className={cn(
                    "shrink-0 rounded px-1.5 py-0.5 text-[0.65rem] font-semibold",
                    ats ? "bg-positive/15 text-positive" : "bg-muted text-muted-foreground"
                  )}
                  title={t(ats ? "cv.atsHint" : "cv.decorativeHint")}
                >
                  {t(ats ? "cv.ats" : "cv.decorative")}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t(`cv.templateHint.${template}`)}
              </p>
              <Button
                type="button"
                variant={inUse ? "secondary" : "outline"}
                className="mt-auto min-h-10"
                onClick={() => selectTemplate(template)}
              >
                {inUse ? (
                  <>
                    <Check aria-hidden />
                    {t("tpl.inUse")}
                  </>
                ) : (
                  <>
                    {t("tpl.use")}
                    <ArrowRight aria-hidden />
                  </>
                )}
              </Button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

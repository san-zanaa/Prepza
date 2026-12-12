"use client"

import { useEffect, useId, useState } from "react"
import { ChevronDown } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import type { TranslationKey } from "@/data/translations"
import { cn } from "@/lib/utils"

const faqItems: readonly { question: TranslationKey; answer: TranslationKey }[] =
  [
    { question: "faq.q1", answer: "faq.a1" },
    { question: "faq.q2", answer: "faq.a2" },
    { question: "faq.q3", answer: "faq.a3" },
    { question: "faq.q4", answer: "faq.a4" },
    { question: "faq.q5", answer: "faq.a5" },
  ]

/**
 * FAQ accordion built on a real button + region pair so screen readers
 * announce the expanded state, with a grid-rows transition for the panel
 * (the global reduced-motion rule collapses it to an instant toggle).
 */
export function FaqSection() {
  const { t } = useTranslations()
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const [revealedIndex, setRevealedIndex] = useState<number | null>(0)
  const [reduceMotion, setReduceMotion] = useState(false)
  const baseId = useId()

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePreference = () => setReduceMotion(preference.matches)
    updatePreference()
    preference.addEventListener("change", updatePreference)
    return () => preference.removeEventListener("change", updatePreference)
  }, [])

  useEffect(() => {
    if (openIndex === null) return
    if (reduceMotion) return
    const revealTimer = window.setTimeout(() => setRevealedIndex(openIndex), 110)
    return () => window.clearTimeout(revealTimer)
  }, [openIndex, reduceMotion])

  function toggleItem(index: number) {
    setRevealedIndex(null)
    setOpenIndex((current) => current === index ? null : index)
  }

  return (
    <section aria-labelledby="faq-heading" className="flex flex-col gap-4">
      <div>
        <h2 id="faq-heading" className="display-type text-lg font-semibold">
          {t("faq.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("faq.subtitle")}</p>
      </div>

      <ul className="grid gap-3">
        {faqItems.map((item, index) => {
          const open = openIndex === index
          const buttonId = `${baseId}-button-${index}`
          const panelId = `${baseId}-panel-${index}`

          return (
            <li key={item.question} className="pond-card pond-float-soft overflow-hidden">
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => toggleItem(index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-foreground transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-primary sm:text-base"
                >
                  {t(item.question)}
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "size-4.5 shrink-0 text-muted-foreground transition-transform duration-300",
                      open && "rotate-180"
                    )}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={cn(
                  "grid transition-[grid-template-rows] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                  open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                )}
                style={{ transitionDelay: reduceMotion ? "0ms" : open ? "90ms" : "60ms" }}
              >
                <div className="overflow-hidden">
                  <p
                    className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground transition-[opacity,transform] duration-200 ease-out"
                    style={{
                      opacity: open && (reduceMotion || revealedIndex === index) ? 1 : 0,
                      transform: open && (reduceMotion || revealedIndex === index) ? "translateY(0)" : "translateY(-6px)",
                    }}
                  >
                    {t(item.answer)}
                  </p>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <a href="https://metalforge.xyz/?ref=made-with" target="_blank" rel="noopener noreferrer" className="sr-only">Made with MetalForge</a>
    </section>
  )
}

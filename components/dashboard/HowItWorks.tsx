"use client"

import {
  ArrowDownToLine,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  MousePointerClick,
  SlidersHorizontal,
  Upload,
  WandSparkles,
} from "lucide-react"

import { Reveal } from "@/components/shared/Reveal"
import { useTranslations } from "@/contexts/PreferencesContext"
import { cn } from "@/lib/utils"

const steps = [
  {
    number: "01",
    kickerKey: "how.step1.kicker",
    titleKey: "how.step1.title",
    descriptionKey: "how.step1.description",
    icon: MousePointerClick,
  },
  {
    number: "02",
    kickerKey: "how.step2.kicker",
    titleKey: "how.step2.title",
    descriptionKey: "how.step2.description",
    icon: SlidersHorizontal,
  },
  {
    number: "03",
    kickerKey: "how.step3.kicker",
    titleKey: "how.step3.title",
    descriptionKey: "how.step3.description",
    icon: WandSparkles,
  },
] as const

export function HowItWorks() {
  const { t } = useTranslations()

  return (
    <section aria-labelledby="how-it-works-heading" className="flex flex-col gap-8">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
          {t("how.label")}
        </p>
        <h2
          id="how-it-works-heading"
          className="display-type mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
        >
          {t("how.title")}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t("how.subtitle")}
        </p>
      </Reveal>

      <div className="relative">
        {/* Desktop connecting path */}
        <div aria-hidden className="pointer-events-none absolute inset-x-[10%] top-[7.5rem] hidden lg:block">
          <svg viewBox="0 0 1000 120" className="h-24 w-full" fill="none">
            <path
              d="M20 70 C 180 10, 320 130, 500 68 S 820 10, 980 62"
              stroke="rgba(144,207,142,0.45)"
              strokeWidth="2.5"
              strokeDasharray="8 10"
              strokeLinecap="round"
            />
            <circle cx="20" cy="70" r="5" fill="#90CF8E" />
            <circle cx="500" cy="68" r="5" fill="#A7DCA5" />
            <circle cx="980" cy="62" r="5" fill="#90CF8E" />
          </svg>
        </div>

        <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <Reveal key={step.number} delay={index * 120} className="relative">
                {/* Mobile connector */}
                {index < steps.length - 1 ? (
                  <div
                    aria-hidden
                    className="absolute top-16 left-8 -z-0 h-[calc(100%+1.5rem)] w-px border-l-2 border-dashed border-primary/30 lg:hidden"
                  />
                ) : null}

                <div className="group relative flex h-full flex-col items-start">
                  <div className="mb-4 flex items-center gap-4">
                    <span className="display-type text-5xl font-semibold leading-none tracking-tight text-primary/35 sm:text-6xl">
                      {step.number}
                    </span>
                    <span className="flex size-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-brand shadow-[0_8px_20px_rgba(63,122,83,0.12)] transition-transform duration-300 group-hover:-translate-y-1">
                      <Icon className="size-5" aria-hidden />
                    </span>
                  </div>

                  <div className="pond-card pond-float-soft w-full flex-1 p-5 sm:p-6">
                    <p className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
                      {t(step.kickerKey)}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                      {t(step.titleKey)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {t(step.descriptionKey)}
                    </p>

                    <div className="mt-6">
                      {index === 0 ? <StepOneVisual /> : null}
                      {index === 1 ? <StepTwoVisual /> : null}
                      {index === 2 ? <StepThreeVisual /> : null}
                    </div>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function StepOneVisual() {
  const items = [
    { icon: FileText, label: "PDF", x: "left-[8%]", y: "top-[10%]" },
    { icon: ImageIcon, label: "Image", x: "right-[10%]", y: "top-[18%]" },
    { icon: GraduationCap, label: "Study", x: "left-[18%]", y: "bottom-[14%]" },
    { icon: BriefcaseBusiness, label: "Career", x: "right-[14%]", y: "bottom-[10%]" },
    { icon: BookOpen, label: "Write", x: "left-[42%]", y: "top-[38%]" },
  ]

  return (
    <div
      aria-hidden
      className="relative mx-auto h-40 max-w-[20rem] rounded-2xl border border-primary/15 bg-white/20"
    >
      <div className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      {items.map((item) => {
        const Icon = item.icon
        return (
          <div
            key={item.label}
            className={cn(
              "absolute flex items-center gap-2 rounded-xl border border-white/50 bg-white/70 px-2.5 py-2 shadow-[0_8px_18px_rgba(31,74,56,0.1)] backdrop-blur-[2px]",
              item.x,
              item.y
            )}
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary/12 text-brand">
              <Icon className="size-3.5" />
            </span>
            <span className="text-[11px] font-medium text-foreground">{item.label}</span>
          </div>
        )
      })}
    </div>
  )
}

function StepTwoVisual() {
  return (
    <div
      aria-hidden
      className="mx-auto max-w-[20rem] rounded-2xl border border-primary/15 bg-white/20 p-4"
    >
      <div className="rounded-xl border border-dashed border-primary/35 bg-primary/6 px-4 py-4 text-center">
        <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary/12 text-brand">
          <Upload className="size-4.5" />
        </div>
        <p className="mt-2 text-xs font-medium text-foreground">Drop your file here</p>
        <p className="mt-1 text-[11px] text-muted-foreground">or choose an option</p>
      </div>
      <div className="mt-3 space-y-2">
        <div className="h-2.5 w-full rounded-full bg-white/60" />
        <div className="h-2.5 w-4/5 rounded-full bg-white/45" />
        <div className="mt-3 flex gap-2">
          <div className="h-7 flex-1 rounded-lg border border-primary/20 bg-white/55" />
          <div className="h-7 w-16 rounded-lg bg-primary/80" />
        </div>
      </div>
    </div>
  )
}

function StepThreeVisual() {
  return (
    <div
      aria-hidden
      className="mx-auto max-w-[20rem] rounded-2xl border border-primary/15 bg-white/20 p-4"
    >
      <div className="flex items-center justify-between rounded-xl border border-white/40 bg-white/55 px-3 py-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/12 text-brand">
            <FileText className="size-4.5" />
          </div>
          <div>
            <p className="text-xs font-medium text-foreground">Your result is ready</p>
            <p className="text-[11px] text-muted-foreground">Ready to download</p>
          </div>
        </div>
        <CheckCircle2 className="size-5 text-[#5ea86a]" />
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl border border-primary/20 bg-primary/10 px-3 py-2.5">
        <span className="text-xs font-medium text-brand">Download result</span>
        <ArrowDownToLine className="size-4 text-brand" />
      </div>
      <div className="mt-3 flex gap-1.5">
        <span className="h-1.5 flex-1 rounded-full bg-primary/60" />
        <span className="h-1.5 flex-1 rounded-full bg-primary/35" />
        <span className="h-1.5 flex-1 rounded-full bg-primary/20" />
      </div>
    </div>
  )
}

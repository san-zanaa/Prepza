"use client"

import { BookOpen, ShieldCheck, Sparkles } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { useTranslations } from "@/contexts/PreferencesContext"

const features = [
  { icon: Sparkles, labelKey: "auth.feature.tools" },
  { icon: ShieldCheck, labelKey: "auth.feature.privacy" },
  { icon: BookOpen, labelKey: "auth.feature.free" },
] as const

export function AuthBranding() {
  const { t } = useTranslations()

  return (
    <aside className="border-b border-border bg-surface px-5 py-4 sm:px-8 lg:grid lg:grid-rows-[auto_1fr] lg:border-e lg:border-b-0 lg:bg-accent/40 lg:px-12 lg:py-9 xl:px-16">
      <Link
        href="/"
        className="inline-flex w-fit items-center rounded-lg"
      >
        <Image
          src="/assets/logo.png"
          alt="Prepza"
          width={1536}
          height={514}
          priority
          className="h-9 w-auto object-contain lg:h-10"
        />
      </Link>

      <div className="hidden self-center py-12 lg:block">
        <div className="max-w-[28rem]">
          <h2 className="text-4xl leading-[1.15] font-semibold tracking-tight text-balance xl:text-5xl">
            {t("auth.brandingHeadline")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {t("auth.brandingSub")}
          </p>
          <ul className="mt-8 space-y-4 border-t border-input pt-6">
            {features.map(({ icon: Icon, labelKey }) => (
              <li
                key={labelKey}
                className="flex items-center gap-3 text-sm leading-relaxed"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-brand">
                  <Icon className="size-4" aria-hidden />
                </span>
                {t(labelKey)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  )
}

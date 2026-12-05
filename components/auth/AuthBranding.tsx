"use client"

import { GraduationCap, Lock, ShieldCheck, Sparkles } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"

const features = [
  { icon: Sparkles, labelKey: "auth.feature.tools" },
  { icon: ShieldCheck, labelKey: "auth.feature.privacy" },
  { icon: Lock, labelKey: "auth.feature.free" },
] as const

export function AuthBranding() {
  const { t } = useTranslations()

  return (
    <aside className="relative hidden overflow-hidden bg-[#11131d] px-10 py-12 text-white lg:flex lg:w-[46%] lg:flex-col lg:justify-between xl:px-14">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 15%, rgba(102,88,232,0.55), transparent 45%), radial-gradient(circle at 85% 80%, rgba(16,185,129,0.35), transparent 40%)",
        }}
      />
      <div className="relative flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_8px_24px_rgba(102,88,232,0.45)]">
          <GraduationCap className="size-6" aria-hidden />
        </span>
        <div>
          <p className="text-xl font-semibold tracking-tight">Prepza</p>
          <p className="text-sm text-white/60">{t("dashboard.tagline")}</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <h1 className="text-3xl leading-tight font-semibold tracking-tight xl:text-[2.1rem]">
          {t("auth.brandingHeadline")}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-white/65">
          {t("auth.brandingSub")}
        </p>
        <ul className="mt-8 flex flex-col gap-3.5">
          {features.map(({ icon: Icon, labelKey }) => (
            <li
              key={labelKey}
              className="flex items-center gap-3 text-sm text-white/80"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Icon className="size-4 text-white" aria-hidden />
              </span>
              {t(labelKey)}
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-white/45">
        {t("auth.brandingFooter")}
      </p>
    </aside>
  )
}

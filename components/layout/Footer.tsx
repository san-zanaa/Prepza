"use client"

import Image from "next/image"
import Link from "next/link"

import { useTranslations } from "@/contexts/PreferencesContext"
import { sections } from "@/data/sections"
import type { SessionUser } from "@/types"

export function Footer({ user }: { user?: SessionUser | null }) {
  const { t, language } = useTranslations()
  const year = new Date().getFullYear()

  const quickLinks = [
    { href: "/", label: t("footer.home") },
    { href: "/tools", label: t("footer.allTools") },
    { href: "/focus", label: t("footer.focus") },
    {
      href: user ? "/profile" : "/sign-in",
      label: user ? t("footer.profile") : t("footer.signIn"),
    },
  ]

  const linkClass =
    "text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary rounded-sm"

  return (
    <footer className="pond-card mx-auto mt-5 mb-6 w-full max-w-6xl px-6 py-7 sm:px-8">
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] lg:gap-10">
        <div className="max-w-sm">
          <Link href="/" className="inline-flex rounded-md focus-visible:outline-2 focus-visible:outline-primary" aria-label="Prepza home">
            <Image
              src="/assets/logo.png"
              alt="Prepza"
              width={1536}
              height={514}
              className="h-8 w-auto object-contain"
            />
          </Link>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            {t("footer.tagline")}
          </p>
        </div>

        <nav aria-label={t("footer.explore")}>
          <h2 className="text-xs font-semibold tracking-[0.16em] text-foreground uppercase">
            {t("footer.explore")}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:max-w-md">
            {sections.map((section) => (
              <li key={section.id} className="min-w-0">
                <Link href={`/tools?category=${section.id}`} className={linkClass}>
                  {section.label[language]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("footer.quickLinks")} className="lg:min-w-36">
          <h2 className="text-xs font-semibold tracking-[0.16em] text-foreground uppercase">
            {t("footer.quickLinks")}
          </h2>
          <ul className="mt-4 grid gap-2.5">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mt-7 flex flex-col gap-2 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">? {year} Prepza</p>
        <p className="text-sm text-muted-foreground">{t("footer.copyright")}</p>
      </div>
    </footer>
  )
}

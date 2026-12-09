import type { Metadata } from "next"
import Script from "next/script"

import "./fonts.css"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { PreferencesProvider } from "@/contexts/PreferencesContext"

/**
 * Fonts are self-hosted (see `app/fonts.css` and `/public/fonts`).
 * `next/font/google` downloads its files from fonts.gstatic.com while
 * compiling, and in Next 16 a single failed download makes Turbopack report
 * "Module not found: @vercel/turbopack-next/internal/font/google/font",
 * which 500s every route. Local files keep dev and builds deterministic.
 * The most used subsets are preloaded so the first paint is not blocked.
 */
const fontPreloads = [
  "/fonts/inter-latin.woff2",
  "/fonts/noto-sans-bengali-bengali.woff2",
  "/fonts/noto-sans-bengali-latin.woff2",
]

export const metadata: Metadata = {
  title: {
    default: "Prepza — Your Preparation, Simplified.",
    template: "%s | Prepza",
  },
  description:
    "Prepza is a privacy-first preparation platform for students, graduates, and job seekers in Bangladesh — documents, calculators, career guidance, and productivity tools in one place.",
}

/**
 * Applies persisted language and text-size preferences before hydration
 * so the first paint already matches the user's choice.
 */
const preferenceScript = `
(function () {
  try {
    var language = localStorage.getItem("prepza.language");
    if (language === "en" || language === "bn") {
      document.documentElement.lang = language;
    }
    if (localStorage.getItem("prepza.fontSize") === "large") {
      document.documentElement.setAttribute("data-font-size", "large");
    }
  } catch (error) {
    // Storage unavailable — defaults apply.
  }
})();
`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="antialiased">
      <body>
        {fontPreloads.map((href) => (
          <link
            key={href}
            rel="preload"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
            href={href}
          />
        ))}
        <Script id="prepza-preferences" strategy="beforeInteractive">
          {preferenceScript}
        </Script>
        <ThemeProvider>
          <PreferencesProvider>{children}</PreferencesProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

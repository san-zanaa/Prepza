import type { Metadata } from "next"
import Script from "next/script"

import "./fonts.css"
import "./globals.css"
import { PondBackground } from "@/components/layout/PondBackground"
import { ThemeProvider } from "@/components/theme-provider"
import { PreferencesProvider } from "@/contexts/PreferencesContext"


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
          <PreferencesProvider>
            <PondBackground />
            {children}
          </PreferencesProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

import type { Metadata } from "next"
import { Inter, Noto_Sans_Bengali } from "next/font/google"
import Script from "next/script"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { PreferencesProvider } from "@/contexts/PreferencesContext"
import { cn } from "@/lib/utils"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  variable: "--font-bengali",
  display: "swap",
})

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
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", inter.variable, notoSansBengali.variable)}
    >
      <body>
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

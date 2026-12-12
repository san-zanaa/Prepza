import type { Metadata } from "next"
import { headers } from "next/headers"

import "./fonts.css"
import "./globals.css"
import { PondBackground } from "@/components/layout/PondBackground"
import { DownloadProgressManager } from "@/components/shared/DownloadProgressManager"
import { ThemeProvider } from "@/components/theme-provider"
import { PreferencesProvider } from "@/contexts/PreferencesContext"


const fontPreloads = [
  "/fonts/inter-latin.woff2",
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
    if (localStorage.getItem("prepza.fontSize") === "large") {
      document.documentElement.setAttribute("data-font-size", "large");
    }
  } catch (error) {
    // Storage unavailable — defaults apply.
  }
})();
`

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined

  return (
    <html lang="en" suppressHydrationWarning className="antialiased">
      <head>
        {/* Browsers conceal the CSP nonce attribute before React hydrates. */}
        <script
          id="prepza-preferences"
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: preferenceScript }}
        />
      </head>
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
        <ThemeProvider nonce={nonce}>
          <PreferencesProvider>
            <PondBackground />
            <DownloadProgressManager />
            {children}
          </PreferencesProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

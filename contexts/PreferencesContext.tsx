"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import { en, type TranslationKey } from "@/data/translations"
import {
  readFontSize,
  subscribePreferences,
  writeFontSize,
} from "@/lib/storage"
import type { FontSizePreference } from "@/types"

interface PreferencesValue {
  language: "en"
  fontSize: FontSizePreference
  setFontSize: (fontSize: FontSizePreference) => void
  t: (key: TranslationKey) => string
  formatToolCount: (count: number) => string
}

const PreferencesContext = createContext<PreferencesValue | null>(null)

const getServerFontSize = (): FontSizePreference => "normal"

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const fontSize = useSyncExternalStore(
    subscribePreferences,
    readFontSize,
    getServerFontSize
  )

  const setFontSize = useCallback((next: FontSizePreference) => {
    writeFontSize(next)
  }, [])

  useEffect(() => {
    if (fontSize === "large") {
      document.documentElement.setAttribute("data-font-size", "large")
    } else {
      document.documentElement.removeAttribute("data-font-size")
    }
  }, [fontSize])

  const t = useCallback((key: TranslationKey) => en[key], [])

  const formatToolCount = useCallback(
    (count: number) => {
      const key =
        count === 1 ? "dashboard.toolCountOne" : "dashboard.toolCountMany"
      return t(key).replace("{count}", String(count))
    },
    [t]
  )

  const value = useMemo<PreferencesValue>(
    () => ({
      language: "en",
      fontSize,
      setFontSize,
      t,
      formatToolCount,
    }),
    [fontSize, setFontSize, t, formatToolCount]
  )

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences(): PreferencesValue {
  const context = useContext(PreferencesContext)
  if (!context) {
    throw new Error("usePreferences must be used within PreferencesProvider")
  }
  return context
}

export const useTranslations = usePreferences

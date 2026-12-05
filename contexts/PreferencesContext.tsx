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

import {
  en,
  localizeNumber,
  translations,
  type TranslationKey,
} from "@/data/translations"
import {
  readFontSize,
  readLanguage,
  subscribePreferences,
  writeFontSize,
  writeLanguage,
} from "@/lib/storage"
import type { FontSizePreference, Language } from "@/types"

interface PreferencesValue {
  language: Language
  fontSize: FontSizePreference
  setLanguage: (language: Language) => void
  setFontSize: (fontSize: FontSizePreference) => void
  t: (key: TranslationKey) => string
  formatToolCount: (count: number) => string
}

const PreferencesContext = createContext<PreferencesValue | null>(null)

const getServerLanguage = (): Language => "en"
const getServerFontSize = (): FontSizePreference => "normal"

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(
    subscribePreferences,
    readLanguage,
    getServerLanguage
  )
  const fontSize = useSyncExternalStore(
    subscribePreferences,
    readFontSize,
    getServerFontSize
  )

  const setLanguage = useCallback((next: Language) => {
    writeLanguage(next)
  }, [])

  const setFontSize = useCallback((next: FontSizePreference) => {
    writeFontSize(next)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    if (fontSize === "large") {
      document.documentElement.setAttribute("data-font-size", "large")
    } else {
      document.documentElement.removeAttribute("data-font-size")
    }
  }, [language, fontSize])

  const t = useCallback(
    (key: TranslationKey) => translations[language][key] ?? en[key],
    [language]
  )

  const formatToolCount = useCallback(
    (count: number) => {
      const key =
        count === 1 ? "dashboard.toolCountOne" : "dashboard.toolCountMany"
      return t(key).replace("{count}", localizeNumber(count, language))
    },
    [t, language]
  )

  const value = useMemo(
    () => ({
      language,
      fontSize,
      setLanguage,
      setFontSize,
      t,
      formatToolCount,
    }),
    [language, fontSize, setLanguage, setFontSize, t, formatToolCount]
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

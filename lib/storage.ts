import { tools } from "@/data/tools"
import type { FontSizePreference, Language } from "@/types"



const LANGUAGE_KEY = "prepza.language"
const FONT_SIZE_KEY = "prepza.fontSize"
const RECENT_TOOLS_KEY = "prepza.recentTools"
const FAVORITE_TOOLS_KEY = "prepza.favoriteTools"
const SIDEBAR_KEY = "prepza.sidebarCollapsed"
const MAX_RECENT_TOOLS = 8

type Listener = () => void

const listeners = new Set<Listener>()
let storageListening = false

function emitChange(): void {
  for (const listener of listeners) listener()
}

function handleStorageEvent(event: StorageEvent): void {
  if (
    event.key === null ||
    event.key === LANGUAGE_KEY ||
    event.key === FONT_SIZE_KEY ||
    event.key === RECENT_TOOLS_KEY ||
      event.key === FAVORITE_TOOLS_KEY ||
    event.key === SIDEBAR_KEY
  ) {
    emitChange()
  }
}

export function subscribePreferences(listener: Listener): () => void {
  listeners.add(listener)

  if (!storageListening) {
    storageListening = true
    window.addEventListener("storage", handleStorageEvent)
  }

  return () => {
    listeners.delete(listener)
  }
}

function safeRead(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeWrite(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}


export function readLanguage(): Language {
  const raw = safeRead(LANGUAGE_KEY)
  return raw === "bn" || raw === "en" ? raw : "en"
}

export function writeLanguage(next: Language): void {
  safeWrite(LANGUAGE_KEY, next)
  emitChange()
}


export function readFontSize(): FontSizePreference {
  return safeRead(FONT_SIZE_KEY) === "large" ? "large" : "normal"
}

export function writeFontSize(next: FontSizePreference): void {
  safeWrite(FONT_SIZE_KEY, next)
  emitChange()
}


const knownToolIds = new Set(tools.map((tool) => tool.id))

function parseToolIds(key: string, raw: string | null): { ids: string[]; raw: string | null } {
  if (!raw) return { ids: [], raw }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { ids: [], raw }
    const ids = parsed.filter(
      (id): id is string => typeof id === "string" && knownToolIds.has(id)
    )
    if (ids.length !== parsed.length && safeRead(key) === raw) {
      const cleaned = JSON.stringify(ids)
      if (safeWrite(key, cleaned)) return { ids, raw: cleaned }
    }
    return { ids, raw }
  } catch {
    return { ids: [], raw }
  }
}

let recentRawCache: string | null | undefined
let recentIdsCache: string[] = []

export function readRecentTools(): string[] {
  const raw = safeRead(RECENT_TOOLS_KEY)
  if (raw !== recentRawCache) {
    const parsed = parseToolIds(RECENT_TOOLS_KEY, raw)
    recentRawCache = parsed.raw
    recentIdsCache = parsed.ids.slice(0, MAX_RECENT_TOOLS)
  }
  return recentIdsCache
}

export function recordToolVisit(toolId: string): void {
  if (!knownToolIds.has(toolId)) return

  const current = readRecentTools().filter((id) => id !== toolId)
  const next = [toolId, ...current].slice(0, MAX_RECENT_TOOLS)
  safeWrite(RECENT_TOOLS_KEY, JSON.stringify(next))
  emitChange()
}

let favoriteRawCache: string | null | undefined
let favoriteIdsCache: string[] = []

export function readFavoriteTools(): string[] {
  const raw = safeRead(FAVORITE_TOOLS_KEY)
  if (raw !== favoriteRawCache) {
    const parsed = parseToolIds(FAVORITE_TOOLS_KEY, raw)
    favoriteRawCache = parsed.raw
    favoriteIdsCache = [...new Set(parsed.ids)]
  }
  return favoriteIdsCache
}

export function toggleFavoriteTool(toolId: string): void {
  if (!knownToolIds.has(toolId)) return
  const current = readFavoriteTools()
  const next = current.includes(toolId) ? current.filter(id => id !== toolId) : [...current, toolId]
  safeWrite(FAVORITE_TOOLS_KEY, JSON.stringify(next))
  emitChange()
}


export function readSidebarCollapsed(): boolean {
  return safeRead(SIDEBAR_KEY) === "true"
}

export function writeSidebarCollapsed(collapsed: boolean): void {
  safeWrite(SIDEBAR_KEY, String(collapsed))
  emitChange()
}

import {
  ArrowLeftRight,
  CaseSensitive,
  Eraser,
  Hash,
  Pilcrow,
  RemoveFormatting,
  Replace,
  Type,
} from "lucide-react"
import type { LocalizedText, Tool } from "@/types"

export const textToolsHub: Tool = {
  id: "text-tools",
  href: "/text-tools",
  name: { en: "Text Tools" } satisfies LocalizedText,
  description: {
    en: "Count, clean, compare, and transform text right in your browser.",
  } satisfies LocalizedText,
  icon: Type,
  plan: [],
  status: "available",
}

const defs = [
  ["word-counter", Type, "Word Counter", "Count words, characters, sentences, and reading time."],
  ["character-counter", Hash, "Character Counter", "See character totals, categories, and remaining limit."],
  ["sentence-counter", Pilcrow, "Sentence Counter", "Count sentences and see average sentence stats."],
  ["text-case-converter", CaseSensitive, "Text Case Converter", "Convert text to upper, lower, title, sentence case and more."],
  ["remove-extra-spaces", Eraser, "Remove Extra Spaces", "Clean extra spaces, blank lines, and messy spacing."],
  ["remove-duplicate-lines", RemoveFormatting, "Remove Duplicate Lines", "Find and remove repeated lines while keeping the order you want."],
  ["text-compare", ArrowLeftRight, "Text Compare", "Compare two texts and see what changed."],
  ["find-and-replace", Replace, "Find & Replace", "Find matches and replace them one by one or all at once."],
] as const

export const textTools: Tool[] = defs.map(([id, icon, en, enDesc]) => ({
  id,
  href: `/${id}`,
  name: { en },
  description: { en: enDesc },
  icon,
  plan: [],
  status: "available",
}))

export const textToolIds = textTools.map((t) => t.id)

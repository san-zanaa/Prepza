import {
  ArrowLeftRight,
  CaseSensitive,
  Eraser,
  Hash,
  ListOrdered,
  Pilcrow,
  RemoveFormatting,
  Replace,
  Type,
  WholeWord,
} from "lucide-react"
import type { LocalizedText, Tool } from "@/types"

export const textToolsHub: Tool = {
  id: "text-tools",
  href: "/text-tools",
  name: { en: "Text Tools", bn: "টেক্সট টুলস" } satisfies LocalizedText,
  description: {
    en: "Count, clean, compare, and transform text right in your browser.",
    bn: "আপনার ব্রাউজারেই টেক্সট গণনা, পরিষ্কার, তুলনা এবং রূপান্তর করুন।",
  } satisfies LocalizedText,
  icon: Type,
  plan: [],
  status: "available",
}

const defs = [
  ["word-counter", Type, "Word Counter", "শব্দ গণনা", "Count words, characters, sentences, and reading time.", "শব্দ, অক্ষর, বাক্য এবং পড়ার সময় গণনা করুন।"],
  ["character-counter", Hash, "Character Counter", "অক্ষর গণনা", "See character totals, categories, and remaining limit.", "অক্ষরের মোট, ধরন এবং বাকি সীমা দেখুন।"],
  ["sentence-counter", Pilcrow, "Sentence Counter", "বাক্য গণনা", "Count sentences and see average sentence stats.", "বাক্য গণনা করুন এবং গড় পরিসংখ্যান দেখুন।"],
  ["text-case-converter", CaseSensitive, "Text Case Converter", "টেক্সট কেস রূপান্তর", "Convert text to upper, lower, title, sentence case and more.", "টেক্সটকে বড় হাতের, ছোট হাতের, টাইটেল কেসসহ নানা রূপে বদলান।"],
  ["remove-extra-spaces", Eraser, "Remove Extra Spaces", "অতিরিক্ত স্পেস সরান", "Clean extra spaces, blank lines, and messy spacing.", "অতিরিক্ত স্পেস, ফাঁকা লাইন এবং এলোমেলো ফাঁক পরিষ্কার করুন।"],
  ["remove-duplicate-lines", RemoveFormatting, "Remove Duplicate Lines", "ডুপ্লিকেট লাইন সরান", "Find and remove repeated lines while keeping the order you want.", "পুনরাবৃত্ত লাইন খুঁজে সরান এবং আপনার পছন্দের ক্রম রাখুন।"],
  ["text-compare", ArrowLeftRight, "Text Compare", "টেক্সট তুলনা", "Compare two texts and see what changed.", "দুটি টেক্সট তুলনা করুন এবং কী বদলেছে দেখুন।"],
  ["text-sorter", ListOrdered, "Text Sorter", "টেক্সট সাজান", "Sort lines alphabetically, numerically, or by length.", "লাইনগুলো বর্ণানুক্রমে, সংখ্যায় বা দৈর্ঘ্য অনুযায়ী সাজান।"],
  ["reverse-text", WholeWord, "Reverse Text", "টেক্সট উল্টান", "Reverse characters, words, or line order safely.", "অক্ষর, শব্দ বা লাইনের ক্রম নিরাপদে উল্টান।"],
  ["find-and-replace", Replace, "Find & Replace", "খুঁজুন ও বদলান", "Find matches and replace them one by one or all at once.", "মিল খুঁজুন এবং একে একে বা সবগুলো একসাথে বদলান।"],
] as const

export const textTools: Tool[] = defs.map(([id, icon, en, bn, enDesc, bnDesc]) => ({
  id,
  href: `/${id}`,
  name: { en, bn },
  description: { en: enDesc, bn: bnDesc },
  icon,
  plan: [],
  status: "available",
}))

export const textToolIds = textTools.map((t) => t.id)

const segmenters =
  typeof Intl.Segmenter === "function"
    ? {
        word: new Intl.Segmenter(["bn", "en"], { granularity: "word" }),
        grapheme: new Intl.Segmenter(undefined, { granularity: "grapheme" }),
        sentence: new Intl.Segmenter(["bn", "en"], { granularity: "sentence" }),
      }
    : null

const whitespace = /^\p{White_Space}+$/u
const sentenceContent = /[\p{L}\p{N}\p{S}]/u
const decimalDigit = /\p{Nd}/u
const letterRe = /\p{L}/u
const numberRe = /\p{N}/u

export function normalizeNewlines(text: string) {
  return text.replace(/\r\n?/g, "\n")
}

export function countWords(text: string) {
  if (!segmenters) {
    return Array.from(
      text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’][\p{L}\p{N}\p{M}]+)*/gu)
    ).length
  }
  let count = 0
  for (const { isWordLike } of segmenters.word.segment(text)) {
    if (isWordLike) count += 1
  }
  return count
}

export function countCharacters(text: string) {
  const normalized = normalizeNewlines(text)
  let characters = 0
  let withoutWhitespace = 0
  if (segmenters) {
    for (const { segment } of segmenters.grapheme.segment(normalized)) {
      characters += 1
      if (!whitespace.test(segment)) withoutWhitespace += 1
    }
  } else {
    for (const character of normalized) {
      characters += 1
      if (!whitespace.test(character)) withoutWhitespace += 1
    }
  }
  return { characters, withoutWhitespace }
}

export function countSentences(text: string) {
  let count = 0
  let start = 0
  for (const match of text.matchAll(/[.!?।॥]+/gu)) {
    const end = match.index ?? 0
    const marks = match[0]
    if (
      marks === "." &&
      decimalDigit.test(text[end - 1] ?? "") &&
      decimalDigit.test(text[end + 1] ?? "")
    ) {
      continue
    }
    if (sentenceContent.test(text.slice(start, end))) count += 1
    start = end + marks.length
  }
  if (sentenceContent.test(text.slice(start))) count += 1
  return count
}

export function countParagraphs(text: string) {
  const normalized = normalizeNewlines(text).trim()
  if (!normalized) return 0
  return normalized.split(/\n\s*\n+/).filter((part) => part.trim().length > 0).length
}

export function analyzeText(text: string) {
  const chars = countCharacters(text)
  const words = countWords(text)
  const sentences = countSentences(text)
  const paragraphs = countParagraphs(text)
  const readingMinutes = words / 200
  const speakingMinutes = words / 130
  return {
    words,
    characters: chars.characters,
    withoutWhitespace: chars.withoutWhitespace,
    sentences,
    paragraphs,
    readingMinutes,
    speakingMinutes,
  }
}

export function characterBreakdown(text: string) {
  const normalized = normalizeNewlines(text)
  let letters = 0
  let numbers = 0
  let spaces = 0
  let special = 0
  const units = segmenters ? Array.from(segmenters.grapheme.segment(normalized), (s) => s.segment) : Array.from(normalized)
  for (const ch of units) {
    if (whitespace.test(ch)) spaces += 1
    else if (letterRe.test(ch)) letters += 1
    else if (numberRe.test(ch)) numbers += 1
    else special += 1
  }
  return { total: units.length, withoutSpaces: units.length - spaces, letters, numbers, spaces, special }
}

export function sentenceStats(text: string) {
  const words = countWords(text)
  const sentences = countSentences(text)
  const characters = countCharacters(text).characters
  return {
    sentences,
    words,
    characters,
    paragraphs: countParagraphs(text),
    averageWords: sentences > 0 ? words / sentences : 0,
    averageCharacters: sentences > 0 ? characters / sentences : 0,
  }
}

export function toUpper(text: string) {
  return text.toUpperCase()
}
export function toLower(text: string) {
  return text.toLowerCase()
}

export function toTitleCase(text: string) {
  return text.replace(/([\p{L}\p{N}][\p{L}\p{N}\p{M}'’]*)/gu, (word) => {
    const chars = Array.from(word)
    return chars
      .map((ch, i) => (i === 0 ? ch.toUpperCase() : ch.toLowerCase()))
      .join("")
  })
}

export function toSentenceCase(text: string) {
  const chars = Array.from(text)
  let capitalizeNext = true
  return chars
    .map((ch) => {
      if (capitalizeNext && /\p{L}/u.test(ch)) {
        capitalizeNext = false
        return ch.toUpperCase()
      }
      if (/[.!?।॥\n]/u.test(ch)) capitalizeNext = true
      if (/\p{L}/u.test(ch)) return ch.toLowerCase()
      return ch
    })
    .join("")
}

export function toCapitalizedCase(text: string) {
  // Capitalize first letter of each word, keep rest as-is? More useful: first upper rest lower.
  return text.replace(/([\p{L}\p{N}][\p{L}\p{N}\p{M}'’]*)/gu, (word) => {
    const chars = Array.from(word)
    return chars.map((ch, i) => (i === 0 ? ch.toUpperCase() : ch.toLowerCase())).join("")
  })
}

export function toAlternatingCase(text: string) {
  let upper = false
  return Array.from(text)
    .map((ch) => {
      if (!/\p{L}/u.test(ch)) return ch
      upper = !upper
      return upper ? ch.toLowerCase() : ch.toUpperCase()
    })
    .join("")
}

export function toInverseCase(text: string) {
  return Array.from(text)
    .map((ch) => {
      if (ch.toUpperCase() !== ch.toLowerCase()) {
        return ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()
      }
      return ch
    })
    .join("")
}

export type CaseMode = "upper" | "lower" | "title" | "sentence" | "capitalized" | "alternating" | "inverse"

export function convertCase(text: string, mode: CaseMode) {
  switch (mode) {
    case "upper":
      return toUpper(text)
    case "lower":
      return toLower(text)
    case "title":
      return toTitleCase(text)
    case "sentence":
      return toSentenceCase(text)
    case "capitalized":
      return toCapitalizedCase(text)
    case "alternating":
      return toAlternatingCase(text)
    case "inverse":
      return toInverseCase(text)
  }
}

export type SpaceCleanupOptions = {
  trimEdges: boolean
  collapseSpaces: boolean
  trimLines: boolean
  removeEmptyLines: boolean
  removeExtraBlankLines: boolean
}

export const defaultSpaceCleanup: SpaceCleanupOptions = {
  trimEdges: true,
  collapseSpaces: true,
  trimLines: true,
  removeEmptyLines: false,
  removeExtraBlankLines: true,
}

export function cleanSpaces(text: string, options: SpaceCleanupOptions) {
  let out = normalizeNewlines(text)
  const before = out
  if (options.trimLines || options.collapseSpaces) {
    out = out
      .split("\n")
      .map((line) => {
        let l = line
        if (options.collapseSpaces) l = l.replace(/[ \t\f\v]+/g, " ")
        if (options.trimLines) l = l.trim()
        else if (options.collapseSpaces) l = l.replace(/[ \t\f\v]+/g, " ")
        return l
      })
      .join("\n")
  }
  if (options.removeEmptyLines) {
    out = out
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .join("\n")
  } else if (options.removeExtraBlankLines) {
    out = out.replace(/\n{3,}/g, "\n\n")
  }
  if (options.trimEdges) out = out.trim()

  const removedSpaces = Math.max(0, (before.match(/[ \t]/g) ?? []).length - (out.match(/[ \t]/g) ?? []).length)
  const beforeLines = before === "" ? 0 : before.split("\n").length
  const afterLines = out === "" ? 0 : out.split("\n").length
  const removedLines = Math.max(0, beforeLines - afterLines)
  return { result: out, removedSpaces, removedLines }
}

export type DedupeOptions = {
  caseSensitive: boolean
  trimForCompare: boolean
  keep: "first" | "last"
}

export function removeDuplicateLines(text: string, options: DedupeOptions) {
  const lines = normalizeNewlines(text).split("\n")
  const originalCount = text === "" ? 0 : lines.length
  const keyOf = (line: string) => {
    let k = options.trimForCompare ? line.trim() : line
    if (!options.caseSensitive) k = k.toLowerCase()
    return k
  }

  let kept: string[]
  if (options.keep === "last") {
    const seen = new Set<string>()
    const reversed: string[] = []
    for (let i = lines.length - 1; i >= 0; i--) {
      const k = keyOf(lines[i])
      if (!seen.has(k)) {
        seen.add(k)
        reversed.push(lines[i])
      }
    }
    kept = reversed.reverse()
  } else {
    const seen = new Set<string>()
    kept = []
    for (const line of lines) {
      const k = keyOf(line)
      if (!seen.has(k)) {
        seen.add(k)
        kept.push(line)
      }
    }
  }
  const uniqueCount = text === "" ? 0 : kept.length
  return { result: kept.join("\n"), originalCount, uniqueCount, removedCount: Math.max(0, originalCount - uniqueCount) }
}

export type SortMode = "az" | "za" | "numeric" | "length-asc" | "length-desc" | "reverse"

export type SortOptions = {
  mode: SortMode
  caseSensitive: boolean
  removeDuplicates: boolean
}

function numericValue(line: string) {
  const m = line.trim().match(/-?\d+(\.\d+)?/)
  return m ? Number(m[0]) : Number.POSITIVE_INFINITY
}

export function sortLines(text: string, options: SortOptions) {
  let lines = normalizeNewlines(text).split("\n")
  if (text === "") return ""
  if (options.removeDuplicates) {
    lines = removeDuplicateLines(lines.join("\n"), { caseSensitive: options.caseSensitive, trimForCompare: false, keep: "first" }).result.split("\n")
  }
  const cmpText = (a: string, b: string) => {
    const aa = options.caseSensitive ? a : a.toLowerCase()
    const bb = options.caseSensitive ? b : b.toLowerCase()
    return aa.localeCompare(bb, ["bn", "en"], { numeric: true, sensitivity: options.caseSensitive ? "variant" : "base" })
  }

  const sorted = [...lines]
  switch (options.mode) {
    case "az":
      sorted.sort(cmpText)
      break
    case "za":
      sorted.sort((a, b) => cmpText(b, a))
      break
    case "numeric":
      sorted.sort((a, b) => {
        const na = numericValue(a)
        const nb = numericValue(b)
        if (na === nb) return cmpText(a, b)
        return na - nb
      })
      break
    case "length-asc":
      sorted.sort((a, b) => Array.from(a).length - Array.from(b).length || cmpText(a, b))
      break
    case "length-desc":
      sorted.sort((a, b) => Array.from(b).length - Array.from(a).length || cmpText(a, b))
      break
    case "reverse":
      sorted.reverse()
      break
  }
  return sorted.join("\n")
}

function graphemes(text: string) {
  if (segmenters) return Array.from(segmenters.grapheme.segment(text), (s) => s.segment)
  return Array.from(text)
}

export type ReverseMode = "text" | "words" | "word-order" | "lines" | "line-order"

export function reverseText(text: string, mode: ReverseMode) {
  const normalized = normalizeNewlines(text)
  switch (mode) {
    case "text":
      return graphemes(normalized).reverse().join("")
    case "words":
      // reverse characters within each word, keep separators in place
      return normalized.replace(/[\p{L}\p{N}\p{M}'’]+/gu, (word) => graphemes(word).reverse().join(""))
    case "word-order":
      return normalized
        .split("\n")
        .map((line) => {
          const parts = line.match(/[\p{L}\p{N}\p{M}'’]+|[^\p{L}\p{N}\p{M}'’]+/gu) ?? [line]
          const words = parts.filter((p) => /[\p{L}\p{N}]/u.test(p))
          let wi = words.length - 1
          return parts
            .map((p) => (/[\p{L}\p{N}]/u.test(p) ? words[wi--] : p))
            .join("")
        })
        .join("\n")
    case "lines":
      return normalized
        .split("\n")
        .map((line) => graphemes(line).reverse().join(""))
        .join("\n")
    case "line-order":
      return normalized.split("\n").reverse().join("\n")
  }
}

export type ComparePart = { type: "same" | "added" | "removed"; value: string }

function tokenizeWords(text: string) {
  // Keep whitespace tokens so we can reconstruct.
  return normalizeNewlines(text).match(/\S+|\s+/g) ?? []
}

export function compareText(original: string, modified: string) {
  const a = tokenizeWords(original)
  const b = tokenizeWords(modified)
  // LCS table (O(n*m) memory) - fine for normal text sizes; fall back to simple for huge.
  const n = a.length
  const m = b.length
  const maxCells = 2_000_000
  let parts: ComparePart[]
  if (n * m > maxCells) {
    // Simple fallback: show all removed then all added.
    parts = []
    if (original) parts.push({ type: "removed", value: original })
    if (modified) parts.push({ type: "added", value: modified })
  } else {
    const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0))
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
    parts = []
    let i = 0
    let j = 0
    const push = (type: ComparePart["type"], value: string) => {
      if (!value) return
      const last = parts[parts.length - 1]
      if (last && last.type === type) last.value += value
      else parts.push({ type, value })
    }
    while (i < n && j < m) {
      if (a[i] === b[j]) {
        push("same", a[i])
        i++
        j++
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        push("removed", a[i])
        i++
      } else {
        push("added", b[j])
        j++
      }
    }
    while (i < n) push("removed", a[i++])
    while (j < m) push("added", b[j++])
  }

  const addedWords = parts.filter((p) => p.type === "added").reduce((s, p) => s + countWords(p.value), 0)
  const removedWords = parts.filter((p) => p.type === "removed").reduce((s, p) => s + countWords(p.value), 0)
  const addedChars = parts.filter((p) => p.type === "added").reduce((s, p) => s + countCharacters(p.value).characters, 0)
  const removedChars = parts.filter((p) => p.type === "removed").reduce((s, p) => s + countCharacters(p.value).characters, 0)
  return { parts, addedWords, removedWords, addedChars, removedChars }
}

export type FindOptions = {
  caseSensitive: boolean
  wholeWord: boolean
}

export type MatchRange = { start: number; end: number }

export function findMatches(text: string, query: string, options: FindOptions): MatchRange[] {
  if (!query) return []
  const hay = normalizeNewlines(text)
  const needle = options.caseSensitive ? query : query.toLowerCase()
  const source = options.caseSensitive ? hay : hay.toLowerCase()
  const matches: MatchRange[] = []
  let from = 0
  while (from <= source.length - needle.length) {
    const idx = source.indexOf(needle, from)
    if (idx === -1) break
    const start = idx
    const end = idx + needle.length
    if (options.wholeWord) {
      const before = start > 0 ? hay[start - 1] : ""
      const after = end < hay.length ? hay[end] : ""
      const isWordChar = (ch: string) => /[\p{L}\p{N}\p{M}_]/u.test(ch)
      if ((before && isWordChar(before)) || (after && isWordChar(after))) {
        from = idx + 1
        continue
      }
    }
    matches.push({ start, end })
    from = Math.max(end, idx + 1)
  }
  return matches
}

export function replaceMatches(
  text: string,
  query: string,
  replacement: string,
  options: FindOptions & { replaceAll?: boolean; currentIndex?: number }
) {
  const normalized = normalizeNewlines(text)
  const matches = findMatches(normalized, query, options)
  if (matches.length === 0) return { result: normalized, matches, replacedCount: 0 }
  if (options.replaceAll) {
    let result = ""
    let last = 0
    for (const m of matches) {
      result += normalized.slice(last, m.start) + replacement
      last = m.end
    }
    result += normalized.slice(last)
    return { result, matches: findMatches(result, query, options), replacedCount: matches.length }
  }
  const index = Math.min(Math.max(0, options.currentIndex ?? 0), matches.length - 1)
  const m = matches[index]
  const result = normalized.slice(0, m.start) + replacement + normalized.slice(m.end)
  return { result, matches: findMatches(result, query, options), replacedCount: 1 }
}

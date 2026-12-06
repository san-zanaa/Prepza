const segmenters =
  typeof Intl.Segmenter === "function"
    ? {
        word: new Intl.Segmenter(["bn", "en"], { granularity: "word" }),
        grapheme: new Intl.Segmenter(undefined, { granularity: "grapheme" }),
      }
    : null

const whitespace = /^\p{White_Space}+$/u
const sentenceContent = /[\p{L}\p{N}\p{S}]/u
const decimalDigit = /\p{Nd}/u

export function countWords(text: string) {
  if (!segmenters) {
    return Array.from(
      text.matchAll(
        /[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’][\p{L}\p{N}\p{M}]+)*/gu
      )
    ).length
  }
  let count = 0
  for (const { isWordLike } of segmenters.word.segment(text)) {
    if (isWordLike) count += 1
  }
  return count
}

/** A grapheme includes its combining marks. Each line break counts once. */
export function countCharacters(text: string) {
  const normalized = text.replace(/\r\n?/g, "\n")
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

/** Count nonempty clauses separated by terminators, including a trailing fragment. */
export function countSentences(text: string) {
  let count = 0
  let start = 0
  for (const match of text.matchAll(/[.!?।]+/gu)) {
    const end = match.index
    const marks = match[0]
    if (
      marks === "." &&
      decimalDigit.test(text[end - 1] ?? "") &&
      decimalDigit.test(text[end + 1] ?? "")
    )
      continue
    if (sentenceContent.test(text.slice(start, end))) count += 1
    start = end + marks.length
  }
  if (sentenceContent.test(text.slice(start))) count += 1
  return count
}

export function analyzeText(text: string) {
  return {
    words: countWords(text),
    ...countCharacters(text),
    sentences: countSentences(text),
  }
}

export const uppercase = (text: string) => text.toUpperCase()
export const lowercase = (text: string) => text.toLowerCase()

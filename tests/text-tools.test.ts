import assert from "node:assert/strict"
import test from "node:test"

import {
  analyzeText,
  characterBreakdown,
  cleanSpaces,
  compareText,
  convertCase,
  countSentences,
  findMatches,
  removeDuplicateLines,
  replaceMatches,
  reverseText,
  sentenceStats,
  sortLines,
} from "../lib/text-tools.ts"

test("word counter counts words, chars, sentences, paragraphs, and times", () => {
  const stats = analyzeText("Hello world. This is Prepza!\n\nSecond paragraph.")
  assert.equal(stats.words, 7)
  assert.equal(stats.sentences, 3)
  assert.equal(stats.paragraphs, 2)
  assert.ok(stats.characters > stats.withoutWhitespace)
  assert.ok(stats.readingMinutes > 0)
})

test("character breakdown counts letters, numbers, spaces, and special chars", () => {
  const s = characterBreakdown("Hi 12!")
  assert.equal(s.letters, 2)
  assert.equal(s.numbers, 2)
  assert.equal(s.spaces, 1)
  assert.equal(s.special, 1)
  assert.equal(s.total, 6)
})

test("sentence counter handles Bangla punctuation", () => {
  assert.equal(countSentences("এটা প্রথম। এটা কি দ্বিতীয়? হ্যাঁ!"), 3)
  const stats = sentenceStats("One two. Three four five.")
  assert.equal(stats.sentences, 2)
  assert.equal(stats.words, 5)
  assert.equal(stats.averageWords, 2.5)
})

test("case converter changes case and preserves Bangla/emoji", () => {
  assert.equal(convertCase("hello world", "upper"), "HELLO WORLD")
  assert.equal(convertCase("HELLO WORLD", "lower"), "hello world")
  assert.equal(convertCase("hello world", "title"), "Hello World")
  assert.equal(convertCase("hello. world! ok?", "sentence"), "Hello. World! Ok?")
  assert.equal(convertCase("hello world", "alternating"), "hElLo WoRlD")
  assert.equal(convertCase("Hello WORLD", "inverse"), "hELLO world")
  assert.equal(convertCase("বাংলা Hello 🙂", "upper"), "বাংলা HELLO 🙂")
})

test("remove extra spaces cleans spaces and lines", () => {
  const out = cleanSpaces("  hello   world  \n\n\n next  ", {
    trimEdges: true,
    collapseSpaces: true,
    trimLines: true,
    removeEmptyLines: false,
    removeExtraBlankLines: true,
  })
  assert.equal(out.result, "hello world\n\nnext")
  assert.ok(out.removedSpaces > 0)
})

test("remove duplicate lines supports case/trim and keep last", () => {
  const out = removeDuplicateLines("Apple\n apple \nBanana\nApple", {
    caseSensitive: false,
    trimForCompare: true,
    keep: "first",
  })
  assert.equal(out.result, "Apple\nBanana")
  assert.equal(out.removedCount, 2)

  const last = removeDuplicateLines("A\nB\nA", { caseSensitive: true, trimForCompare: false, keep: "last" })
  assert.equal(last.result, "B\nA")
})

test("sorter sorts lines", () => {
  assert.equal(sortLines("b\na\nc", { mode: "az", caseSensitive: false, removeDuplicates: false }), "a\nb\nc")
  assert.equal(sortLines("10\n2\n1", { mode: "numeric", caseSensitive: false, removeDuplicates: false }), "1\n2\n10")
  assert.equal(sortLines("bb\na\nccc", { mode: "length-asc", caseSensitive: false, removeDuplicates: false }), "a\nbb\nccc")
})

test("reverse text is unicode-safe", () => {
  assert.equal(reverseText("abc", "text"), "cba")
  assert.equal(reverseText("hello world", "word-order"), "world hello")
  assert.equal(reverseText("ab cd", "words"), "ba dc")
  assert.equal(reverseText("a\nb\nc", "line-order"), "c\nb\na")
  const bangla = "বাংলা"
  const reversed = reverseText(bangla, "text")
  assert.equal(reverseText(reversed, "text"), bangla)
  assert.ok(reversed.length > 0)
})

test("text compare reports added and removed words", () => {
  const diff = compareText("hello world", "hello prepza world")
  assert.equal(diff.removedWords, 0)
  assert.equal(diff.addedWords, 1)
  assert.ok(diff.parts.some((p) => p.type === "added" && p.value.includes("prepza")))
})

test("find and replace finds matches and replaces safely", () => {
  const matches = findMatches("Hello hello HELLO", "hello", { caseSensitive: false, wholeWord: true })
  assert.equal(matches.length, 3)
  const one = replaceMatches("foo bar foo", "foo", "baz", { caseSensitive: true, wholeWord: true, replaceAll: false, currentIndex: 1 })
  assert.equal(one.result, "foo bar baz")
  const all = replaceMatches("foo bar foo", "foo", "baz", { caseSensitive: true, wholeWord: true, replaceAll: true })
  assert.equal(all.result, "baz bar baz")
  const none = findMatches("foobar", "foo", { caseSensitive: true, wholeWord: true })
  assert.equal(none.length, 0)
})

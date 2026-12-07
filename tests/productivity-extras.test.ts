import assert from "node:assert/strict"
import test from "node:test"
import { practiceCategories, practiceCharacters, practiceDifficulties, scorePractice } from "../data/productivity-extras/practice.ts"

import {
  difficulties,
  englishPassages,
  nextPassage,
} from "../data/productivity-extras/passages.ts"
import {
  analyzeText,
  countCharacters,
  countSentences,
  countWords,
  lowercase,
  uppercase,
} from "../lib/productivity-extras/text.ts"
import {
  classifyWpm,
  getAccuracy,
  getElapsed,
  getSecondsRemaining,
  getWpm,
  scoreCharacters,
  TEST_DURATION_MS,
  validTypingEdit,
} from "../lib/productivity-extras/typing.ts"

test("a typing deadline lasts exactly 60 seconds and never goes below zero", () => {
  const start = 430
  assert.equal(TEST_DURATION_MS, 60_000)
  assert.equal(getSecondsRemaining(getElapsed(start, start)), 60)
  assert.equal(getSecondsRemaining(getElapsed(start, start + 999)), 60)
  assert.equal(getSecondsRemaining(getElapsed(start, start + 1_000)), 59)
  assert.equal(getSecondsRemaining(getElapsed(start, start + 30_000)), 30)
  assert.equal(getSecondsRemaining(getElapsed(start, start + 59_999)), 1)
  assert.equal(getSecondsRemaining(getElapsed(start, start + 60_000)), 0)
  assert.equal(getSecondsRemaining(getElapsed(start, start + 120_000)), 0)
  assert.equal(getElapsed(start, start + 120_000), 60_000)
  assert.equal(getElapsed(start, start - 10), 0)
})

test("three- and five-minute tests use their selected deadlines and elapsed time", () => {
  for (const duration of [180_000, 300_000]) {
    assert.equal(getSecondsRemaining(getElapsed(100, 1100, duration), duration), duration / 1000 - 1)
    assert.equal(getElapsed(100, duration + 1000, duration), duration)
    assert.equal(getSecondsRemaining(duration, duration), 0)
    assert.equal(getWpm(300, duration, duration), 300 / 5 / (duration / 60_000))
  }
})

test("practice passages cover every category and difficulty", () => {
  assert.equal(practiceCategories.length, 7)
  for (const category of practiceCategories) {
    assert.equal(category.samples.length, practiceDifficulties.length)
    assert.ok(category.samples.every((passage) => passage.trim().length > 20))
  }
})

test("practice scores Bangla graphemes and removes corrected mistakes", () => {
  const target = "বাংলা লেখা"
  const chars = practiceCharacters(target)
  assert.ok(chars.length < Array.from(target).length)
  assert.deepEqual(scorePractice(target, chars[0] + "x"), {
    correct: 1, incorrect: 1, total: 2, progress: 2 / chars.length * 100,
  })
  const corrected = scorePractice(target, chars[0])
  assert.equal(corrected.correct, 1)
  assert.equal(corrected.incorrect, 0)
  assert.equal(scorePractice(target, target).progress, 100)
})

test("character scores are position-based and corrections remove active mistakes", () => {
  const target = "Book #22: Go!"
  assert.deepEqual(scoreCharacters(target, ""), {
    correct: 0,
    incorrect: 0,
    total: 0,
  })
  assert.deepEqual(scoreCharacters(target, "BooX"), {
    correct: 3,
    incorrect: 1,
    total: 4,
  })
  assert.deepEqual(scoreCharacters(target, "Boo"), {
    correct: 3,
    incorrect: 0,
    total: 3,
  })
  assert.deepEqual(scoreCharacters(target, "Book"), {
    correct: 4,
    incorrect: 0,
    total: 4,
  })
  assert.deepEqual(scoreCharacters(target, "book #23: Go?"), {
    correct: 10,
    incorrect: 3,
    total: 13,
  })
  assert.deepEqual(scoreCharacters("We!", "W😄!"), {
    correct: 2,
    incorrect: 1,
    total: 3,
  })
})

test("each typing edit adds one character or deletes a suffix", () => {
  for (const addition of ["a", " ", "!", "2", "’", "😄"])
    assert.equal(validTypingEdit("aa", "aa" + addition, 3), true)
  assert.equal(validTypingEdit("Book", "Boo", 5), true)
  assert.equal(validTypingEdit("Book", "", 5), true)
  assert.equal(validTypingEdit("Book", "Bok", 5), false)
  assert.equal(validTypingEdit("Book", "Hook", 5), false)
  assert.equal(validTypingEdit("", "pasted", 10), false)
  assert.equal(validTypingEdit("a", "a\n", 3), false)
  assert.equal(validTypingEdit("a", "a\t", 3), false)
  assert.equal(validTypingEdit("a", "a\u200D", 3), false)
  assert.equal(validTypingEdit("aa", "aaa", 2), false)
})

test("WPM uses matched characters and elapsed minutes; accuracy is neutral for empty input", () => {
  assert.equal(getWpm(0, 0), 0)
  assert.equal(getWpm(12, 0), 0)
  assert.equal(getWpm(150, 30_000), 60)
  assert.equal(getWpm(150, 60_000), 30)
  assert.equal(getWpm(150, 80_000), 30)
  assert.equal(getAccuracy(0, 0), 100)
  assert.equal(getAccuracy(9, 12), 75)
  assert.equal(getAccuracy(0, 1), 0)
  const boundaries = [
    [0, "beginner"],
    [19, "beginner"],
    [20, "improving"],
    [35, "intermediate"],
    [50, "advanced"],
    [70, "expert"],
  ] as const
  for (const [wpm, level] of boundaries) assert.equal(classifyWpm(wpm), level)
})

test("each difficulty rotates three distinct, substantial English passages", () => {
  assert.equal(englishPassages.length, 9)
  assert.equal(new Set(englishPassages.map(({ id }) => id)).size, 9)
  for (const difficulty of difficulties) {
    const first = nextPassage(difficulty)
    const second = nextPassage(difficulty, first.id)
    const third = nextPassage(difficulty, second.id)
    assert.equal(new Set([first.id, second.id, third.id]).size, 3)
    assert.equal(nextPassage(difficulty, third.id).id, first.id)
    for (const passage of [first, second, third]) {
      assert.equal(passage.language, "en")
      assert.equal(passage.difficulty, difficulty)
      assert.ok(passage.text.length > 600)
    }
  }
})

test("blank, whitespace-only, and punctuation-only inputs yield appropriate counts", () => {
  assert.deepEqual(analyzeText(""), {
    words: 0,
    characters: 0,
    withoutWhitespace: 0,
    sentences: 0,
  })
  assert.deepEqual(analyzeText(" \t\r\n"), {
    words: 0,
    characters: 3,
    withoutWhitespace: 0,
    sentences: 0,
  })
  assert.deepEqual(analyzeText("...?! ।"), {
    words: 0,
    characters: 7,
    withoutWhitespace: 6,
    sentences: 0,
  })
  assert.equal(countWords("   Hello,    world!  \nNew day.  "), 4)
})

test("Unicode words and graphemes include Bangla conjuncts, digits, accents, and emoji", () => {
  assert.equal(countWords("  আমি বাংলা লিখি।\n  Two words, 42.  "), 6)
  assert.deepEqual(countCharacters("A\r\nবাংলা!"), {
    characters: 5,
    withoutWhitespace: 4,
  })
  assert.deepEqual(countCharacters("ক্ষ 👩‍💻\t!"), {
    characters: 5,
    withoutWhitespace: 3,
  })
  assert.deepEqual(countCharacters("e\u0301\rএ"), {
    characters: 3,
    withoutWhitespace: 2,
  })
})

test("sentence boundaries include Bangla danda, group punctuation, and keep decimals intact", () => {
  assert.equal(countSentences("Hello... Really?!\nশেষ।"), 3)
  assert.equal(countSentences("?! ।\n"), 0)
  assert.equal(countSentences("Numbers 1.5 and ২.৫. No final punctuation"), 2)
  assert.equal(countSentences("A line\ncontinued on another line"), 1)
  assert.equal(countSentences("1.5... Next"), 2)
})

test("case conversion keeps Bangla and paragraph breaks, with Unicode-aware Latin changes", () => {
  assert.equal(uppercase("Café\nবাংলা"), "CAFÉ\nবাংলা")
  assert.equal(lowercase("CAFÉ\nবাংলা"), "café\nবাংলা")
  assert.equal(uppercase("straße"), "STRASSE")
  assert.equal(analyzeText(uppercase("ß")).characters, 2)
})

test("long text remains intact and all counts scale to many paragraphs", () => {
  const paragraph = "বাংলা hello!\n"
  const single = analyzeText(paragraph)
  const repetitions = 10_000
  const result = analyzeText(paragraph.repeat(repetitions))
  assert.deepEqual(result, {
    words: single.words * repetitions,
    characters: single.characters * repetitions,
    withoutWhitespace: single.withoutWhitespace * repetitions,
    sentences: single.sentences * repetitions,
  })
})

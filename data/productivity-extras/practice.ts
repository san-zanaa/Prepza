export const practiceCategories = [
  { id: "general", en: "General English", bn: "সাধারণ ইংরেজি", samples: [
    "The morning light falls on the garden. A small bird rests on the wall.",
    "A quiet walk through the neighborhood offers time to notice familiar places.",
    "Small routines can make a difficult day feel manageable when we give ourselves time to pause.",
  ] },
  { id: "sentences", en: "English Sentences", bn: "ইংরেজি বাক্য", samples: [
    "Please open the window. The room feels warm today.",
    "After the rain stopped, the children returned to the playground and shared their stories.",
    "Although the meeting began late, the team reviewed each proposal carefully and agreed on the next steps.",
  ] },
  { id: "technology", en: "Technology", bn: "প্রযুক্তি", samples: [
    "A phone can help us find useful information and stay in touch.",
    "A secure password is longer, unique, and stored in a trusted password manager.",
    "Before sharing a file online, check the access settings and remove permissions that are no longer needed.",
  ] },
  { id: "education", en: "Education", bn: "শিক্ষা", samples: [
    "We read a new story in class and asked questions about it.",
    "A study plan works best when it includes regular breaks and time to review difficult topics.",
    "Students can deepen their understanding by explaining an idea in their own words and comparing examples.",
  ] },
  { id: "programming", en: "Programming", bn: "প্রোগ্রামিং", samples: [
    "A program follows a set of clear steps to complete a task.",
    "A function can take an input, apply a rule, and return a useful result.",
    "When a test fails, inspect the input and expected output before changing the implementation.",
  ] },
  { id: "knowledge", en: "General Knowledge", bn: "সাধারণ জ্ঞান", samples: [
    "The earth travels around the sun once each year.",
    "A river carries water from higher ground toward a lake, another river, or the sea.",
    "Libraries preserve knowledge in many forms and give communities a place to learn together.",
  ] },
  { id: "bangla", en: "Bangla Practice", bn: "বাংলা অনুশীলন", samples: [
    "আজ সকালে আকাশ পরিষ্কার। পাখিরা গাছে গান গাইছে।",
    "প্রতিদিন একটু করে অনুশীলন করলে নতুন কাজ সহজ হয়ে যায়।",
    "আমাদের বিদ্যালয়ের গ্রন্থাগারে নানা বিষয়ের বই আছে। বন্ধুরা মিলে সেখানে পড়তে ভালো লাগে।",
  ] },
] as const

export const practiceDifficulties = ["beginner", "intermediate", "advanced"] as const
export type PracticeCategory = (typeof practiceCategories)[number]["id"]
export type PracticeDifficulty = (typeof practiceDifficulties)[number]

export function practiceCharacters(text: string): string[] {
  const normalized = text.normalize("NFC")
  return typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(normalized), ({ segment }) => segment)
    : Array.from(normalized)
}

export function scorePractice(target: string, input: string) {
  const expected = practiceCharacters(target)
  const typed = practiceCharacters(input)
  const correct = typed.reduce((total, character, index) => total + Number(character === expected[index]), 0)
  return { correct, incorrect: typed.length - correct, total: typed.length, progress: expected.length ? Math.min(100, typed.length / expected.length * 100) : 0 }
}

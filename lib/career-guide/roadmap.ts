import {
  bilingual as b,
  findCareer,
  type Bilingual,
  type Career,
} from "../../data/career-guide/catalog.ts"
import {
  methods,
  skillCategories,
  type Assessment,
  type Method,
} from "../../data/career-guide/assessment.ts"
import {
  technicalRoadmaps,
  type Milestone,
} from "../../data/career-guide/roadmaps.ts"
import { specialistRoadmaps } from "../../data/career-guide/specialist-roadmaps.ts"
import { getResources } from "../../data/career-guide/resources.ts"
import type { Difficulty } from "../../data/career-guide/interview-types.ts"

const curricula: Record<string, Milestone[]> = {
  ...technicalRoadmaps,
  ...specialistRoadmaps,
}

const fullStackReview: Milestone = {
  title: b("Cross-layer reliability", "অ্যাপের সব স্তরে নির্ভরযোগ্যতা"),
  topics: [
    b("Idempotent booking requests", "আইডেমপোটেন্ট বুকিং রিকোয়েস্ট"),
    b("Retry and conflict handling", "রিট্রাই ও কনফ্লিক্ট ব্যবস্থাপনা"),
    b("Booking audit history", "বুকিং অডিট হিস্ট্রি"),
  ],
  project: b(
    "Demonstrate a booking retry after a lost response without creating a duplicate",
    "রেসপন্স হারানোর পর ডুপ্লিকেট ছাড়া বুকিং রিট্রাই দেখান"
  ),
}

export const hasCurriculum = (id: string) => Object.hasOwn(curricula, id)

export type TaskCategory = "study" | "practice" | "project" | "reviewTask"

const methodInstructions: Record<Method, (topic: Bilingual) => Bilingual> = {
  video: (topic) =>
    b(
      `Watch a lesson on ${topic.en}. Pause and reproduce one example.`,
      `${topic.bn} নিয়ে একটি পাঠ দেখুন। থামিয়ে একটি উদাহরণ নিজে করুন।`
    ),
  docs: (topic) =>
    b(
      `Read a reference on ${topic.en} and annotate one working example.`,
      `${topic.bn} নিয়ে রেফারেন্স পড়ে একটি কার্যকর উদাহরণে টীকা লিখুন।`
    ),
  projects: (topic) =>
    b(
      `Add one use of ${topic.en} to this month’s project and record what changed.`,
      `এই মাসের প্রকল্পে ${topic.bn} ব্যবহার করে কী বদলেছে লিখুন।`
    ),
  reading: (topic) =>
    b(
      `Read about ${topic.en} and summarize two points in your own words.`,
      `${topic.bn} নিয়ে পড়ে নিজের ভাষায় দুটি মূল কথা লিখুন।`
    ),
  interactive: (topic) =>
    b(
      `Solve one exercise about ${topic.en}. Check your result and record a correction.`,
      `${topic.bn} নিয়ে একটি অনুশীলন করুন। ফল যাচাই করে একটি সংশোধন লিখুন।`
    ),
}

const fallbackPhases = [
  [
    b("Research the role", "ভূমিকা নিয়ে গবেষণা"),
    b("Role responsibilities", "ভূমিকার দায়িত্ব"),
    b("Evidence from role descriptions", "পদের বর্ণনা থেকে প্রমাণ"),
    b(
      "Compare three role descriptions and list recurring tasks",
      "তিনটি পদের বর্ণনা তুলনা করে সাধারণ কাজের তালিকা করুন"
    ),
  ],
  [
    b("Learn the foundation", "ভিত্তি শিখুন"),
    b("Vocabulary and workflow", "পরিভাষা ও ওয়ার্কফ্লো"),
    b("Worked examples", "সমাধান করা উদাহরণ"),
    b(
      "Recreate one small existing example using cleared sample materials",
      "অনুমোদিত নমুনা দিয়ে একটি ছোট বিদ্যমান উদাহরণ আবার তৈরি করুন"
    ),
  ],
  [
    b("Practice the workflow", "ওয়ার্কফ্লো অনুশীলন"),
    b("Task breakdown", "কাজ ভাগ করা"),
    b("Quality checks", "মান যাচাই"),
    b(
      "Complete one end-to-end practice task and record its constraints",
      "শুরু থেকে শেষ পর্যন্ত একটি অনুশীলন করে সীমা লিখুন"
    ),
  ],
  [
    b("Create a project draft", "প্রকল্পের খসড়া বানান"),
    b("Project scope", "প্রকল্পের পরিসর"),
    b("Acceptance criteria", "গ্রহণের মানদণ্ড"),
    b(
      "Create a first draft and check it against three acceptance criteria",
      "প্রথম খসড়া বানিয়ে তিনটি মানদণ্ডে যাচাই করুন"
    ),
  ],
  [
    b("Review and refine", "পর্যালোচনা ও উন্নতি"),
    b("Peer feedback", "সহপাঠীর মতামত"),
    b("Revision priorities", "সংশোধনের অগ্রাধিকার"),
    b(
      "Get one review and document changes and remaining limitations",
      "একটি পর্যালোচনা নিয়ে পরিবর্তন ও সীমাবদ্ধতা লিখুন"
    ),
  ],
  [
    b("Present your work", "কাজ উপস্থাপন করুন"),
    b("Portfolio walkthrough", "পোর্টফোলিও ব্যাখ্যা"),
    b("Interview rehearsal", "ইন্টারভিউ অনুশীলন"),
    b(
      "Present your work in five minutes and write a next-month plan",
      "পাঁচ মিনিটে কাজ দেখিয়ে পরের মাসের পরিকল্পনা লিখুন"
    ),
  ],
]

const relevantSkills: Record<string, (keyof typeof skillCategories)[]> = {
  frontend: ["web", "programming"],
  backend: ["programming", "web"],
  fullstack: ["web", "programming"],
  react: ["web", "programming"],
  next: ["web", "programming"],
  mern: ["web", "programming"],
  flutter: ["mobile", "programming"],
  ux: ["ux"],
  marketing: ["marketing", "writing"],
  seo: ["marketing", "writing"],
  analyst: ["data", "office"],
  graphic: ["graphic"],
  government: ["writing", "office"],
  bank: ["office", "data"],
  bcs: ["writing", "communication"],
}

export function careerFor(profile: Assessment): Career {
  const custom = profile.customCareer.trim() || "—"
  return (
    findCareer(profile.career) ?? {
      id: "custom",
      group: "public",
      title: b(custom, custom),
      focus: b(custom, custom),
      artifact: b(
        "a first role-relevant project",
        "ভূমিকা অনুযায়ী একটি প্রথম প্রকল্প"
      ),
    }
  )
}

function taskDifficulty(
  level: Assessment["level"],
  month: number,
  project: boolean
): Difficulty {
  if (
    level === "advanced" ||
    (level === "intermediate" && (month >= 3 || project))
  )
    return "advanced"
  return level === "intermediate" ||
    month >= 3 ||
    (level === "basic" && project)
    ? "intermediate"
    : "beginner"
}

function topicActivity(
  topic: Bilingual,
  method: Method,
  applied: boolean,
  weeklyMinutes: number,
  finalWeek: boolean
) {
  if (finalWeek) {
    if (weeklyMinutes < 120)
      return b(
        `Mini version. Set aside one study session: ${topic.en}. Save a small draft and note your next step.`,
        `ছোট সংস্করণ। একটি পড়ার সেশন রাখুন: ${topic.bn}। ছোট খসড়া রেখে পরের পদক্ষেপ লিখুন।`
      )
    if (applied)
      return b(
        `${topic.en}. Test one realistic exception and explain a trade-off in your notes.`,
        `${topic.bn}। বাস্তব একটি ব্যতিক্রম পরীক্ষা করে নোটে সিদ্ধান্তের যুক্তি লিখুন।`
      )
    return b(
      `${topic.en}. Save evidence of the result and list one improvement.`,
      `${topic.bn}। ফলের প্রমাণ রাখুন ও একটি উন্নতি লিখুন।`
    )
  }
  if (weeklyMinutes < 60)
    return b(
      `Use a short example to recall one idea about ${topic.en}. Write one sentence showing how you would use it.`,
      `${topic.bn} নিয়ে একটি ছোট উদাহরণ দেখুন। কীভাবে ব্যবহার করবেন এক বাক্যে লিখুন।`
    )
  if (applied)
    return b(
      `Use this format: ${methods[method].en}. Compare two approaches to ${topic.en} and record the limitation of your choice.`,
      `এই পদ্ধতি নিন: ${methods[method].bn}। ${topic.bn} নিয়ে দুটি পদ্ধতি তুলনা করে বাছাইয়ের সীমা লিখুন।`
    )
  return methodInstructions[method](topic)
}

function foundation(profile: Assessment, career: Career): Bilingual {
  if (profile.education === "ssc" || profile.education === "hsc") {
    return b(
      "Use a school or community example. Explain your choices without relying on specialist vocabulary.",
      "স্কুল বা এলাকার একটি উদাহরণ নিন। কঠিন পরিভাষা ছাড়া সিদ্ধান্ত বুঝিয়ে বলুন।"
    )
  }
  if (profile.education === "diploma") {
    return b(
      "Connect the exercise to a lab workflow and retain steps someone else can repeat.",
      "অনুশীলনটি ল্যাবের কাজের সঙ্গে মিলিয়ে অন্য কেউ পুনরাবৃত্তি করতে পারে এমন ধাপ রাখুন।"
    )
  }
  if (profile.subject.trim()) {
    return b(
      `Use an example from ${profile.subject.trim()} to demonstrate ${career.focus.en}.`,
      `${profile.subject.trim()} থেকে উদাহরণ নিয়ে ${career.focus.bn} দেখান।`
    )
  }
  if (profile.education === "graduate" || profile.education === "masters") {
    return b(
      "Use prior coursework or research as evidence and record one limitation.",
      "আগের কোর্স বা গবেষণা প্রমাণ হিসেবে ব্যবহার করে একটি সীমাবদ্ধতা লিখুন।"
    )
  }
  return b(
    "Pick a familiar campus or local example so you can focus on practicing the workflow.",
    "অনুশীলনে মন দিতে পরিচিত ক্যাম্পাস বা স্থানীয় উদাহরণ বেছে নিন।"
  )
}

function languagePractice(profile: Assessment): Bilingual {
  if (profile.language === "bn")
    return b(
      "Keep your notes in Bangla and retain English technical keywords for reference.",
      "বাংলায় নোট লিখুন এবং রেফারেন্সের জন্য ইংরেজি টেকনিক্যাল শব্দ রাখুন।"
    )
  if (profile.language === "en")
    return b(
      "Write your recap in English and check unfamiliar terms against the reference.",
      "ইংরেজিতে সারাংশ লিখুন ও অপরিচিত শব্দ রেফারেন্সে মিলিয়ে দেখুন।"
    )
  return b(
    "Keep a short Bangla explanation and an English glossary for new terms.",
    "নতুন শব্দের জন্য ছোট বাংলা ব্যাখ্যা ও ইংরেজি শব্দের তালিকা রাখুন।"
  )
}

export function buildRoadmap(profile: Assessment) {
  const career = careerFor(profile)
  const dedicated = hasCurriculum(career.id)
  const base = dedicated
    ? curricula[career.id]
    : fallbackPhases.map(([title, first, second, project]): Milestone => ({
        title,
        topics: [first, career.focus, second],
        project,
      }))
  const custom = profile.customSkills.map((value) =>
    value.trim().toLocaleLowerCase()
  )
  const overlaps =
    profile.skills.some((skill) =>
      relevantSkills[career.id]?.includes(skill)
    ) ||
    base[0].topics.some(
      (topic) =>
        custom.includes(topic.en.toLocaleLowerCase()) ||
        custom.includes(topic.bn.toLocaleLowerCase())
    )
  const firstApplied =
    profile.level === "advanced" ||
    profile.level === "intermediate" ||
    (profile.level === "basic" && overlaps)
  const advancedFirst =
    dedicated && firstApplied && career.group === "technology"
  // Verify prerequisite skills through the first applied milestone, then revisit the
  // foundations as a review rather than repeating two months of intro exercises.
  const review = career.id === "fullstack" ? fullStackReview : base[0]
  const ordered = advancedFirst
    ? [base[1], base[2], base[3], review, base[4], base[5]]
    : base
  const weeklyMinutes = profile.minutes * profile.days
  const formats: Method[] = profile.methods.length
    ? profile.methods
    : ["reading", "interactive"]
  const resources = getResources(profile)
  const context = foundation(profile, career)
  const months = ordered.map((milestone, index) => {
    const focused =
      (firstApplied &&
        (index < 2 || (advancedFirst && milestone === review))) ||
      (overlaps && index === 0)
    const weekly = [...milestone.topics, milestone.project].map(
      (topic, week) => {
        const finalWeek = week === 3
        const format = formats[(index + week) % formats.length]
        const category: TaskCategory = finalWeek
          ? "project"
          : focused
            ? "reviewTask"
            : format === "projects" || format === "interactive"
              ? "practice"
              : "study"
        const baseMinutes = Math.min(weeklyMinutes, finalWeek ? 240 : 120)
        const description = topicActivity(
          topic,
          format,
          focused || profile.level === "advanced",
          weeklyMinutes,
          finalWeek
        )
        const linked =
          !finalWeek &&
          (format === "video"
            ? resources.find((item) => item.category === "video")
            : format === "docs" || format === "reading"
              ? resources.find(
                  (item) =>
                    item.category === "official" || item.category === "articles"
                )
              : undefined)
        return {
          id: `m${index + 1}w${week + 1}`,
          title: topic,
          category,
          difficulty: taskDifficulty(profile.level, index, finalWeek),
          minutes: baseMinutes,
          resource: linked || null,
          description,
          extra:
            weeklyMinutes - baseMinutes >= 30 && !finalWeek
              ? b(
                  `Use a second session to practice another example of ${topic.en} and note where your first result differed.`,
                  `দ্বিতীয় সেশনে ${topic.bn}-এর আরেকটি উদাহরণ করে প্রথম ফলের সঙ্গে পার্থক্য লিখুন।`
                )
              : null,
        }
      }
    )
    return {
      title: milestone.title,
      objectives: milestone.topics,
      project: milestone.project,
      weekly,
      criteria:
        weeklyMinutes < 120
          ? b(
              "Finish the weekly exercises and keep a small project draft with a next step.",
              "সাপ্তাহিক অনুশীলন শেষ করে পরবর্তী পদক্ষেপসহ ছোট প্রকল্পের খসড়া রাখুন।"
            )
          : b(
              "Complete all four weeks and keep a working project result with a written quality check.",
              "চার সপ্তাহ শেষ করে লিখিত মান যাচাইসহ প্রকল্পের কার্যকর ফল রেখে দিন।"
            ),
      outcome: b(
        `A piece of work you can explain using ${milestone.topics[0].en} and ${milestone.topics[1].en}.`,
        `${milestone.topics[0].bn} ও ${milestone.topics[1].bn} ব্যবহার করে ব্যাখ্যা করা যায় এমন কাজ।`
      ),
    }
  })
  const seen = new Set<string>()
  const skills = months
    .flatMap((month, monthIndex) =>
      month.objectives
        .map((name, index) => {
          if (seen.has(name.en)) return null
          seen.add(name.en)
          return {
            id: `m${monthIndex + 1}s${index + 1}`,
            name,
            month: monthIndex,
            importance: (index === 0 || (index === 1 && monthIndex < 2)
              ? "essential"
              : index === 1 || monthIndex < 3
                ? "important"
                : "bonus") as "essential" | "important" | "bonus",
            minutes: month.weekly[index].minutes,
            description: month.weekly[index].description,
          }
        })
        .filter((skill) => skill !== null)
    )
    .map((skill, index) => ({ ...skill, order: index + 1 }))
  return {
    career,
    dedicated,
    context,
    languagePractice: languagePractice(profile),
    months,
    skills,
    weeklyMinutes,
    resources,
  }
}

export type Roadmap = ReturnType<typeof buildRoadmap>

export function progress(ids: string[], completed: string[]) {
  const known = new Set(completed)
  const count = ids.filter((id) => known.has(id)).length
  return {
    count,
    total: ids.length,
    percent: ids.length ? Math.round((count / ids.length) * 100) : 0,
  }
}

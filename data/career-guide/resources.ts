import { bilingual as b, type Bilingual } from "./catalog.ts"
import type { Assessment, Method } from "./assessment.ts"

type Category =
  "official" | "course" | "video" | "platform" | "ideas" | "articles"

interface Resource {
  id: string
  category: Category
  title: Bilingual
  description: Bilingual
  platform: string
  language: "en" | "bn"
  url: string
  access: "free" | "unknownAccess"
  verification: "verified" | "unverified"
}

type Entry = [
  string,
  Category,
  string,
  string,
  string,
  string,
  string,
  "en" | "bn",
  boolean,
  boolean?,
]

const entries: Entry[] = [
  [
    "mdn",
    "official",
    "Web development curriculum",
    "ওয়েব ডেভেলপমেন্ট কারিকুলাম",
    "Practice HTML, CSS, and JavaScript in the browser.",
    "ব্রাউজারে HTML, CSS ও JavaScript অনুশীলন করুন।",
    "https://developer.mozilla.org/en-US/docs/Learn_web_development",
    "en",
    true,
  ],
  [
    "react",
    "official",
    "React Quick Start",
    "React কুইক স্টার্ট",
    "Learn components, state, and events through examples.",
    "উদাহরণ দিয়ে কম্পোনেন্ট, স্টেট ও ইভেন্ট শিখুন।",
    "https://react.dev/learn",
    "en",
    true,
  ],
  [
    "next",
    "official",
    "App Router documentation",
    "App Router ডকুমেন্টেশন",
    "Read the guides on routing, rendering, and data.",
    "রাউটিং, রেন্ডারিং ও ডেটার গাইড পড়ুন।",
    "https://nextjs.org/docs/app/getting-started",
    "en",
    true,
  ],
  [
    "next-course",
    "course",
    "Next.js dashboard course",
    "Next.js ড্যাশবোর্ড কোর্স",
    "Build a dashboard through a guided project.",
    "নির্দেশনা অনুসরণ করে ড্যাশবোর্ড বানান।",
    "https://nextjs.org/learn",
    "en",
    true,
  ],
  [
    "express",
    "official",
    "Express getting started",
    "Express শুরু করার গাইড",
    "Set up an app and follow the official routing guides.",
    "অ্যাপ সেটআপ করে অফিসিয়াল রাউটিং গাইড অনুসরণ করুন।",
    "https://expressjs.com/en/starter/installing/",
    "en",
    true,
  ],
  [
    "mongo",
    "official",
    "MongoDB manual",
    "MongoDB ম্যানুয়াল",
    "Compare document schemas and indexing approaches.",
    "ডকুমেন্ট স্কিমা ও ইনডেক্সিং পদ্ধতি তুলনা করুন।",
    "https://www.mongodb.com/docs/manual/",
    "en",
    true,
  ],
  [
    "flutter",
    "official",
    "Flutter documentation",
    "Flutter ডকুমেন্টেশন",
    "Follow examples for layouts, navigation, and testing.",
    "লেআউট, নেভিগেশন ও টেস্টিংয়ের উদাহরণ দেখুন।",
    "https://docs.flutter.dev/",
    "en",
    true,
  ],
  [
    "figma",
    "official",
    "Figma Help Center",
    "Figma হেল্প সেন্টার",
    "Look up prototyping and component workflows.",
    "প্রোটোটাইপ ও কম্পোনেন্ট ওয়ার্কফ্লো দেখুন।",
    "https://help.figma.com/hc/en-us",
    "en",
    true,
  ],
  [
    "wai",
    "articles",
    "Introduction to web accessibility",
    "ওয়েব অ্যাক্সেসিবিলিটির পরিচয়",
    "Use accessibility examples to review an interface.",
    "ইন্টারফেস পর্যালোচনায় অ্যাক্সেসিবিলিটির উদাহরণ ব্যবহার করুন।",
    "https://www.w3.org/WAI/fundamentals/accessibility-intro/",
    "en",
    true,
  ],
  [
    "skillshop",
    "course",
    "Google Skillshop",
    "Google Skillshop",
    "Explore training on Google marketing and measurement products.",
    "Google মার্কেটিং ও পরিমাপের টুলের প্রশিক্ষণ দেখুন।",
    "https://skillshop.withgoogle.com/",
    "en",
    false,
  ],
  [
    "seo",
    "official",
    "SEO Starter Guide",
    "SEO স্টার্টার গাইড",
    "Review site structure, discovery, and useful content.",
    "সাইটের কাঠামো, খুঁজে পাওয়া ও কার্যকর কনটেন্ট জানুন।",
    "https://developers.google.com/search/docs/fundamentals/seo-starter-guide",
    "en",
    true,
  ],
  [
    "powerbi",
    "course",
    "Power BI learning paths",
    "Power BI লার্নিং পাথ",
    "Practice data preparation, modeling, and reporting.",
    "ডেটা প্রস্তুতি, মডেলিং ও রিপোর্টিং অনুশীলন করুন।",
    "https://learn.microsoft.com/en-us/training/powerplatform/power-bi",
    "en",
    true,
  ],
  [
    "kaggle",
    "platform",
    "Public datasets",
    "পাবলিক ডেটাসেট",
    "Choose a small dataset and check its license before reuse.",
    "ছোট ডেটাসেট বেছে নিয়ে ব্যবহারের আগে লাইসেন্স দেখুন।",
    "https://www.kaggle.com/datasets",
    "en",
    false,
  ],
  [
    "adobe",
    "articles",
    "Illustrator skill guide",
    "Illustrator স্কিল গাইড",
    "Read about drawing, color, and type exercises. In-app exercises may require Illustrator.",
    "আঁকা, রঙ ও টাইপের অনুশীলন সম্পর্কে পড়ুন। অ্যাপের অনুশীলনে Illustrator লাগতে পারে।",
    "https://helpx.adobe.com/illustrator/desktop/get-started/learn-the-basics/learn-skills-quick-skill-guide.html",
    "en",
    false,
  ],
  [
    "bpsc",
    "official",
    "BPSC notices and syllabus",
    "বিপিএসসি নোটিশ ও সিলেবাস",
    "Check the relevant notice before planning an application or mock exam.",
    "আবেদন বা মক পরিকল্পনার আগে সংশ্লিষ্ট নোটিশ দেখুন।",
    "https://bpsc.gov.bd/",
    "bn",
    true,
  ],
  [
    "bb",
    "official",
    "Bangladesh Bank",
    "বাংলাদেশ ব্যাংক",
    "Read about the financial system and follow the official recruitment links.",
    "আর্থিক ব্যবস্থা সম্পর্কে পড়ুন এবং অফিসিয়াল নিয়োগ লিংক দেখুন।",
    "https://www.bb.org.bd/en/index.php",
    "en",
    true,
  ],
  [
    "stack",
    "video",
    "JavaScript tutorials in Bangla",
    "বাংলায় JavaScript টিউটোরিয়াল",
    "Look for DOM practice and JavaScript walkthroughs.",
    "DOM অনুশীলন ও JavaScript ব্যাখ্যা খুঁজে নিন।",
    "https://www.youtube.com/channel/UCrmHQdRbYKFsB602Duho4Tw",
    "bn",
    false,
  ],
  [
    "mdn-play",
    "ideas",
    "MDN layout examples",
    "MDN লেআউটের উদাহরণ",
    "Adapt a layout recipe for an event page or dashboard.",
    "ইভেন্ট পেজ বা ড্যাশবোর্ডের জন্য একটি লেআউট বদলে বানান।",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/How_to/Layout_cookbook",
    "en",
    true,
  ],
]

const platforms = [
  "MDN",
  "React",
  "Next.js",
  "Vercel",
  "Express",
  "MongoDB",
  "Flutter",
  "Figma",
  "W3C",
  "Google Skillshop",
  "Google Search Central",
  "Microsoft Learn",
  "Kaggle",
  "Adobe",
  "BPSC",
  "Bangladesh Bank",
  "Stack Learner",
  "MDN",
]
const resources: Resource[] = entries.map(
  (
    [
      id,
      category,
      en,
      bn,
      detailEn,
      detailBn,
      url,
      language,
      free,
      verified = true,
    ],
    index
  ) => ({
    id,
    category,
    title: b(en, bn),
    description: b(detailEn, detailBn),
    url,
    language,
    platform: platforms[index],
    access: free && verified ? "free" : "unknownAccess",
    verification: verified ? "verified" : "unverified",
  })
)

const sources: Record<string, string[]> = {
  frontend: ["mdn", "react", "next", "stack", "wai", "mdn-play"],
  backend: ["express", "mdn", "stack"],
  fullstack: ["express", "react", "next-course", "stack"],
  react: ["react", "mdn", "stack", "wai", "mdn-play"],
  next: ["next", "next-course", "react", "wai", "stack"],
  mern: ["mongo", "express", "react", "stack"],
  flutter: ["flutter", "wai"],
  ux: ["figma", "wai"],
  marketing: ["skillshop", "seo"],
  seo: ["seo", "skillshop"],
  analyst: ["powerbi", "kaggle"],
  graphic: ["adobe", "figma"],
  government: ["bpsc"],
  bank: ["bb"],
  bcs: ["bpsc"],
  android: ["wai"],
  software: ["mdn"],
  qa: ["mdn", "wai"],
  scientist: ["kaggle"],
  ai: ["kaggle"],
  product: ["figma", "wai"],
  social: ["skillshop"],
  writer: ["seo"],
  creator: ["skillshop"],
  research: ["kaggle"],
  finance: ["bb", "powerbi"],
}

const resourceMethods: Record<Category, Method> = {
  official: "docs",
  course: "interactive",
  video: "video",
  platform: "interactive",
  ideas: "projects",
  articles: "reading",
}

export function getResources(profile: Assessment): Resource[] {
  const ids = sources[profile.career] ?? []
  const rank = (resource: Resource) =>
    Number(profile.language === resource.language) * 2 +
    Number(profile.methods.includes(resourceMethods[resource.category]))
  return resources
    .filter((resource) => ids.includes(resource.id))
    .sort((a, b) => rank(b) - rank(a))
}

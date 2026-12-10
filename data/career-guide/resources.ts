import { englishText as b, type CareerText } from "./catalog.ts"
import type { Assessment, Method } from "./assessment.ts"

type Category =
  "official" | "course" | "video" | "platform" | "ideas" | "articles"

interface Resource {
  id: string
  category: Category
  title: CareerText
  description: CareerText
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
  "en" | "bn",
  boolean,
  boolean?,
]

const entries: Entry[] = [
  [
    "mdn",
    "official",
    "Web development curriculum",
    "Practice HTML, CSS, and JavaScript in the browser.",
    "https://developer.mozilla.org/en-US/docs/Learn_web_development",
    "en",
    true,
  ],
  [
    "react",
    "official",
    "React Quick Start",
    "Learn components, state, and events through examples.",
    "https://react.dev/learn",
    "en",
    true,
  ],
  [
    "next",
    "official",
    "App Router documentation",
    "Read the guides on routing, rendering, and data.",
    "https://nextjs.org/docs/app/getting-started",
    "en",
    true,
  ],
  [
    "next-course",
    "course",
    "Next.js dashboard course",
    "Build a dashboard through a guided project.",
    "https://nextjs.org/learn",
    "en",
    true,
  ],
  [
    "express",
    "official",
    "Express getting started",
    "Set up an app and follow the official routing guides.",
    "https://expressjs.com/en/starter/installing/",
    "en",
    true,
  ],
  [
    "mongo",
    "official",
    "MongoDB manual",
    "Compare document schemas and indexing approaches.",
    "https://www.mongodb.com/docs/manual/",
    "en",
    true,
  ],
  [
    "flutter",
    "official",
    "Flutter documentation",
    "Follow examples for layouts, navigation, and testing.",
    "https://docs.flutter.dev/",
    "en",
    true,
  ],
  [
    "figma",
    "official",
    "Figma Help Center",
    "Look up prototyping and component workflows.",
    "https://help.figma.com/hc/en-us",
    "en",
    true,
  ],
  [
    "wai",
    "articles",
    "Introduction to web accessibility",
    "Use accessibility examples to review an interface.",
    "https://www.w3.org/WAI/fundamentals/accessibility-intro/",
    "en",
    true,
  ],
  [
    "skillshop",
    "course",
    "Google Skillshop",
    "Explore training on Google marketing and measurement products.",
    "https://skillshop.withgoogle.com/",
    "en",
    false,
  ],
  [
    "seo",
    "official",
    "SEO Starter Guide",
    "Review site structure, discovery, and useful content.",
    "https://developers.google.com/search/docs/fundamentals/seo-starter-guide",
    "en",
    true,
  ],
  [
    "powerbi",
    "course",
    "Power BI learning paths",
    "Practice data preparation, modeling, and reporting.",
    "https://learn.microsoft.com/en-us/training/powerplatform/power-bi",
    "en",
    true,
  ],
  [
    "kaggle",
    "platform",
    "Public datasets",
    "Choose a small dataset and check its license before reuse.",
    "https://www.kaggle.com/datasets",
    "en",
    false,
  ],
  [
    "adobe",
    "articles",
    "Illustrator skill guide",
    "Read about drawing, color, and type exercises. In-app exercises may require Illustrator.",
    "https://helpx.adobe.com/illustrator/desktop/get-started/learn-the-basics/learn-skills-quick-skill-guide.html",
    "en",
    false,
  ],
  [
    "bpsc",
    "official",
    "BPSC notices and syllabus",
    "Check the relevant notice before planning an application or mock exam.",
    "https://bpsc.gov.bd/",
    "bn",
    true,
  ],
  [
    "bb",
    "official",
    "Bangladesh Bank",
    "Read about the financial system and follow the official recruitment links.",
    "https://www.bb.org.bd/en/index.php",
    "en",
    true,
  ],
  [
    "stack",
    "video",
    "JavaScript tutorials in Bangla",
    "Look for DOM practice and JavaScript walkthroughs.",
    "https://www.youtube.com/channel/UCrmHQdRbYKFsB602Duho4Tw",
    "bn",
    false,
  ],
  [
    "mdn-play",
    "ideas",
    "MDN layout examples",
    "Adapt a layout recipe for an event page or dashboard.",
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
      detailEn,
      url,
      language,
      free,
      verified = true,
    ],
    index
  ) => ({
    id,
    category,
    title: b(en),
    description: b(detailEn),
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

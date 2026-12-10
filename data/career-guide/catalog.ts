export type CareerText = { en: string }

export const englishText = (en: string): CareerText => ({ en })

const b = englishText

export const groups = {
  technology: b("Technology & development"),
  creative: b("Digital & creative careers"),
  business: b("Business & professional careers"),
  public: b("Government & other careers"),
}

export type CareerGroup = keyof typeof groups
type CareerEntry = [
  id: string,
  title: string,
  focus: string,
  artifact: string,
]

const entries: Record<CareerGroup, CareerEntry[]> = {
  technology: [
    [
      "frontend",
      "Frontend Developer",
      "accessible browser interfaces",
      "campus events website",
    ],
    [
      "backend",
      "Backend Developer",
      "reliable APIs and databases",
      "library lending API",
    ],
    [
      "fullstack",
      "Full-Stack Developer",
      "complete web applications",
      "campus tutoring platform",
    ],
    [
      "react",
      "React Developer",
      "interactive React interfaces",
      "study planner",
    ],
    [
      "next",
      "Next.js Developer",
      "production-ready App Router applications",
      "scholarship directory",
    ],
    [
      "mern",
      "MERN Stack Developer",
      "MongoDB-backed React and Express applications",
      "used-book marketplace",
    ],
    [
      "flutter",
      "Flutter Developer",
      "cross-platform mobile applications",
      "commuter expense tracker",
    ],
    [
      "android",
      "Android Developer",
      "Kotlin and Android interfaces",
      "offline Android notes app",
    ],
    [
      "software",
      "Software Engineer",
      "requirements, implementation and testing",
      "tested booking service",
    ],
    [
      "qa",
      "QA / Software Tester",
      "test design and defect reporting",
      "checkout test suite and defect log",
    ],
    [
      "analyst",
      "Data Analyst",
      "cleaning, querying and communicating data",
      "retail sales dashboard",
    ],
    [
      "scientist",
      "Data Scientist",
      "exploratory analysis and model evaluation",
      "forecasting notebook",
    ],
    [
      "ai",
      "AI / Machine Learning Engineer",
      "model baselines and deployment",
      "evaluated text classification demo",
    ],
    [
      "security",
      "Cybersecurity Analyst",
      "defensive monitoring and incident triage",
      "incident report based on sample logs",
    ],
    [
      "ux",
      "UI/UX Designer",
      "user research and accessible prototypes",
      "campus library booking prototype",
    ],
    [
      "product",
      "Product Designer",
      "problem discovery and design decisions",
      "onboarding design case study",
    ],
  ],
  creative: [
    [
      "marketing",
      "Digital Marketing Specialist",
      "campaign planning and measurement",
      "local tutoring campaign",
    ],
    [
      "seo",
      "SEO Specialist",
      "search visibility and site audits",
      "local services SEO audit",
    ],
    [
      "social",
      "Social Media Manager",
      "content scheduling and community management",
      "one-month content calendar",
    ],
    [
      "writer",
      "Content Writer",
      "source research and editing",
      "three-article portfolio",
    ],
    [
      "graphic",
      "Graphic Designer",
      "visual hierarchy and brand production",
      "bilingual festival identity kit",
    ],
    [
      "video",
      "Video Editor",
      "story pacing, audio and captions",
      "captioned interview edit",
    ],
    [
      "motion",
      "Motion Graphics Designer",
      "keyframes and animated typography",
      "animated title sequence",
    ],
    [
      "creator",
      "Content Creator",
      "story planning and audience feedback",
      "three-part tutorial series",
    ],
  ],
  business: [
    [
      "business",
      "Business Analyst",
      "process mapping and acceptance criteria",
      "requirements brief for inventory",
    ],
    [
      "project",
      "Project Manager",
      "scope, scheduling and risk",
      "volunteer event delivery plan",
    ],
    [
      "hr",
      "HR Executive",
      "recruitment and onboarding workflows",
      "sample onboarding kit",
    ],
    [
      "accountant",
      "Accountant",
      "journal entries and reconciliation",
      "sample month-end ledger",
    ],
    [
      "finance",
      "Financial Analyst",
      "financial ratios and scenario modeling",
      "cash-flow scenario workbook",
    ],
    [
      "sales",
      "Sales Executive",
      "discovery calls and pipeline tracking",
      "practice sales pipeline",
    ],
    [
      "support",
      "Customer Support Specialist",
      "ticket triage and escalation",
      "support playbook for common issues",
    ],
    [
      "assistant",
      "Virtual Assistant",
      "coordination and document organization",
      "client handover pack",
    ],
  ],
  public: [
    [
      "government",
      "Government Job Candidate",
      "circular literacy and competitive exam practice",
      "application checklist and mock log",
    ],
    [
      "bank",
      "Bank Job Candidate",
      "quantitative aptitude and banking service scenarios",
      "bank exam practice and viva notebook",
    ],
    [
      "bcs",
      "BCS Candidate",
      "preliminary practice, written arguments and viva",
      "BCS mock, essay and viva dossier",
    ],
    [
      "teacher",
      "Teacher / Lecturer",
      "lesson design and formative assessment",
      "demonstration lesson and rubric",
    ],
    [
      "research",
      "Research Assistant",
      "literature review and reproducible data collection",
      "annotated bibliography and data log",
    ],
    [
      "owner",
      "Entrepreneur / Business Owner",
      "customer discovery and unit economics",
      "small-business validation brief",
    ],
  ],
}

export interface Career {
  id: string
  group: CareerGroup
  title: CareerText
  focus: CareerText
  artifact: CareerText
}

export const careers: Career[] = Object.entries(entries).flatMap(
  ([group, rows]) =>
    rows.map(([id, title, focus, artifact]) => ({
      id,
      group: group as CareerGroup,
      title: b(title),
      focus: b(focus),
      artifact: b(artifact),
    }))
)

export function findCareer(id: string) {
  return careers.find((career) => career.id === id)
}

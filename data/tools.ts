import {
  Briefcase,
  Calculator,
  Camera,
  FileSignature,
  FileText,
  FolderOpen,
  GraduationCap,
  Mail,
  Map,
  Mic,
  ShieldAlert,
  Target,
  Zap,
} from "lucide-react"
import type { Tool, ToolCategory, ToolCategoryId } from "@/types"

export const toolCategories: ToolCategory[] = [
  {
    id: "documents",
    label: { en: "Documents", bn: "নথি" },
    description: {
      en: "Create photos, PDFs, CVs, and cover pages.",
      bn: "ছবি, PDF, সিভি ও কভার পেজ তৈরি করুন।",
    },
    icon: FolderOpen,
  },
  {
    id: "calculators",
    label: { en: "Calculators", bn: "ক্যালকুলেটর" },
    description: {
      en: "CGPA, age, score, and fee calculations.",
      bn: "সিজিপিএ, বয়স, স্কোর ও ফি হিসাব।",
    },
    icon: Calculator,
  },
  {
    id: "career",
    label: { en: "Career", bn: "ক্যারিয়ার" },
    description: {
      en: "Guidance for jobs, skills, and applications.",
      bn: "চাকরি, স্কিল ও আবেদনের নির্দেশনা।",
    },
    icon: Target,
  },
  {
    id: "productivity",
    label: { en: "Productivity", bn: "প্রোডাক্টিভিটি" },
    description: {
      en: "Voice notes and everyday utilities.",
      bn: "ভয়েস নোট ও দৈনন্দিন টুল।",
    },
    icon: Zap,
  },
]


export const tools: Tool[] = [
  {
    id: "photo-maker",
    href: "/photo-maker",
    name: { en: "Photo & Signature Maker", bn: "ফটো ও সিগনেচার মেকার" },
    description: {
      en: "Prepare job application photos and signatures with exact presets.",
      bn: "চাকরির আবেদনের জন্য ঠিক প্রিসেটে ছবি ও সিগনেচার তৈরি করুন।",
    },
    category: "documents",
    icon: Camera,
    status: "available",
    plan: [
      {
        en: "Upload JPG or PNG photos and signatures with a live preview.",
        bn: "JPG বা PNG ছবি ও সিগনেচার আপলোড করে লাইভ প্রিভিউ দেখুন।",
      },
      {
        en: "Remove backgrounds and switch between white, sky-blue, or transparent.",
        bn: "ব্যাকগ্রাউন্ড সরিয়ে সাদা, আকাশি নীল বা স্বচ্ছ পটভূমি বেছে নিন।",
      },
      {
        en: "Crop, resize, and download with verified file dimensions and size.",
        bn: "ক্রপ, রিসাইজ করে যাচাই করা মাপ ও সাইজসহ ডাউনলোড করুন।",
      },
      {
        en: "Presets for job photos (300×300), signatures (300×80), and passport photos (413×531).",
        bn: "চাকরির ছবি (৩০০×৩০০), সিগনেচার (৩০০×৮০) ও পাসপোর্ট ছবি (৪১৩×৫৩১)-এর প্রিসেট।",
      },
    ],
  },
  {
    id: "pdf-studio",
    href: "/pdf-studio",
    name: { en: "Smart PDF Studio", bn: "স্মার্ট PDF স্টুডিও" },
    description: {
      en: "Build, merge, and compress PDFs entirely in your browser.",
      bn: "সম্পূর্ণ ব্রাউজারেই PDF তৈরি, মার্জ ও কম্প্রেস করুন।",
    },
    category: "documents",
    icon: FileText,
    plan: [
      {
        en: "Convert one or many images into a clean A4 PDF.",
        bn: "এক বা একাধিক ছবি থেকে পরিপাটি A4 PDF তৈরি করুন।",
      },
      {
        en: "Reorder images before export and merge multiple PDF files.",
        bn: "এক্সপোর্টের আগে ছবির ক্রম বদলান একাধিক PDF মার্জ করুন।",
      },
      {
        en: "Compress certificates to 100 KB, 200 KB, or 500 KB targets when achievable.",
        bn: "সম্ভব হলে সনদ ১০০ KB, ২০০ KB বা ৫০০ KB লক্ষ্যে কম্প্রেস করুন।",
      },
      {
        en: "Honest feedback when a target size cannot be reached.",
        bn: "লক্ষ্য সাইজ না পাওয়া গেলে সৎ প্রতিক্রিয়া দেখানো হবে।",
      },
    ],
  },
  {
    id: "cv-builder",
    href: "/cv-builder",
    name: { en: "ATS CV Builder", bn: "ATS CV বিল্ডার" },
    description: {
      en: "Design an ATS-friendly CV with a live A4 preview.",
      bn: "লাইভ A4 প্রিভিউসহ ATS-বান্ধব সিভি তৈরি করুন।",
    },
    category: "documents",
    icon: Briefcase,
    status: "available",
    plan: [
      {
        en: "Split-screen editor with a live A4 preview.",
        bn: "স্প্লিট-স্ক্রিন এডিটর ও লাইভ A4 প্রিভিউ।",
      },
      {
        en: "Sections for objective, education (SSC to Masters), skills, projects, experience, and references.",
        bn: "অবজেক্টিভ, শিক্ষা (SSC থেকে মাস্টার্স), স্কিল, প্রজেক্ট, অভিজ্ঞতা ও রেফারেন্স সেকশন।",
      },
      {
        en: "Sample fresher CV you can load and edit.",
        bn: "লোড ও সম্পাদনা করা যায় এমন ফ্রেশার সিভির নমুনা।",
      },
      {
        en: "Selectable A4 PDF export and private account saves.",
        bn: "নির্বাচনযোগ্য লেখাসহ A4 PDF এবং ব্যক্তিগত অ্যাকাউন্টে সিভি সংরক্ষণ।",
      },
    ],
  },
  {
    id: "cover-page",
    href: "/cover-page",
    name: {
      en: "Assignment & Lab Report Cover Page Maker",
      bn: "অ্যাসাইনমেন্ট ও ল্যাব রিপোর্ট কভার পেজ মেকার",
    },
    description: {
      en: "Create an academic cover page, preview it live, and download it as an A4 PDF.",
      bn: "একাডেমিক কভার পেজ তৈরি করুন, সঙ্গে সঙ্গে প্রিভিউ দেখুন এবং A4 PDF ডাউনলোড করুন।",
    },
    category: "documents",
    icon: FileSignature,
    status: "available",
    plan: [
      {
        en: "Templates for assignment and lab report cover pages.",
        bn: "অ্যাসাইনমেন্ট ও ল্যাব রিপোর্টের টেমপ্লেট।",
      },
      {
        en: "Fields for institution, student, course, teacher, and submission date.",
        bn: "প্রতিষ্ঠান, শিক্ষার্থী, কোর্স, শিক্ষক ও জমার তারিখের ঘর।",
      },
      {
        en: "Live preview as you type.",
        bn: "টাইপ করার সাথে সাথে লাইভ প্রিভিউ।",
      },
      {
        en: "A4 PDF export.",
        bn: "A4 PDF এক্সপোর্ট।",
      },
    ],
  },
  {
    id: "cgpa-calculator",
    href: "/cgpa-calculator",
    name: { en: "CGPA Calculator", bn: "সিজিপিএ ক্যালকুলেটর" },
    description: {
      en: "Bangladesh UGC-compatible GPA and CGPA calculation.",
      bn: "বাংলাদেশ ইউজিসি অনুযায়ী জিপিএ ও সিজিপিএ হিসাব।",
    },
    category: "calculators",
    icon: GraduationCap,
    plan: [
      {
        en: "Add courses with name, credit, and obtained grade.",
        bn: "কোর্সের নাম, ক্রেডিট ও প্রাপ্ত গ্রেডসহ কোর্স যোগ করুন।",
      },
      {
        en: "Semester GPA and cumulative CGPA totals.",
        bn: "সেমিস্টার GPA ও কিউমুলেটিভ CGPA হিসাব।",
      },
      {
        en: "Target GPA calculator for remaining semesters.",
        bn: "বাকি সেমিস্টারের জন্য টার্গেট GPA ক্যালকুলেটর।",
      },
      {
        en: "Configurable grading scale to match institutional policies.",
        bn: "প্রতিষ্ঠানের নীতি অনুযায়ী গ্রেডিং স্কেল কনফিগারযোগ্য।",
      },
    ],
  },
  {
    id: "calculators",
    href: "/calculators",
    name: {
      en: "Age, Score & Fee Calculators",
      bn: "বয়স, স্কোর ও ফি ক্যালকুলেটর",
    },
    description: {
      en: "Age, GPA conversion, and mobile banking fee tools.",
      bn: "বয়স, GPA রূপান্তর ও মোবাইল ব্যাংকিং ফি হিসাব।",
    },
    category: "calculators",
    icon: Calculator,
    plan: [
      {
        en: "Exact age in years, months, and days — including on a cutoff date.",
        bn: "কাটঅফ তারিখসহ বছর, মাস ও দিনে সঠিক বয়স।",
      },
      {
        en: "Eligibility checks for 30 and 32-year age limits.",
        bn: "৩০ ও ৩২ বছর বয়সসীমার যোগ্যতা যাচাই।",
      },
      {
        en: "Configurable GPA scale conversion rules.",
        bn: "কনফিগারযোগ্য GPA স্কেল রূপান্তর নিয়ম।",
      },
      {
        en: "Mobile banking fee calculator with editable provider rates.",
        bn: "সম্পাদনাযোগ্য হারসহ মোবাইল ব্যাংকিং ফি ক্যালকুলেটর।",
      },
    ],
  },
  {
    id: "career-guide",
    status: "available",
    href: "/career-guide",
    name: { en: "Career Roadmap", bn: "ক্যারিয়ার রোডম্যাপ" },
    description: {
      en: "Personalized learning roadmaps with progress tracking.",
      bn: "অগ্রগতি ট্র্যাকিংসহ ব্যক্তিগত শেখার রোডম্যাপ।",
    },
    category: "career",
    icon: Map,
    plan: [
      {
        en: "Pick your academic background and career target.",
        bn: "আপনার শিক্ষাগত পটভূই ও ক্যারিয়ার লক্ষ্য বেছে নিন।",
      },
      {
        en: "Get a personalized roadmap with a six-month checklist.",
        bn: "ছয় মাসের চেকলিস্টসহ ব্যক্তিগত রোডম্যাপ পান।",
      },
      {
        en: "Recommended skills, interview questions, and answers.",
        bn: "প্রস্তাবিত স্কিল, ইন্টারভিউ প্রশ্ন ও উত্তর।",
      },
      {
        en: "Progress saved locally in your browser.",
        bn: "অগ্রগতি ব্রাউজারে স্থানীয়ভাবে সংরক্ষিত হয়।",
      },
    ],
  },
  {
    id: "scam-checker",
    href: "/scam-checker",
    name: { en: "Job Scam Checker", bn: "স্ক্যাম চেকার" },
    description: {
      en: "Indicator-based risk assessment for job postings.",
      bn: "চাকরির বিজ্ঞাপনের ঝুঁকির ইঙ্গিত-ভিত্তিক যাচাই।",
    },
    category: "career",
    icon: ShieldAlert,
    plan: [
      {
        en: "Paste a job description and company details for analysis.",
        bn: "বিশ্লেষণের জন্য চাকরির বর্ণনা ও প্রতিষ্ঠানের তথ্য দিন।",
      },
      {
        en: "Rule-based risk score from 0 to 100 with highlighted indicators.",
        bn: "০ থেকে ১০০ রুল-ভিত্তিক রিস্ক স্কোর ও সংকেত হাইলাইট।",
      },
      {
        en: "Plain-language explanations for every warning sign.",
        bn: "প্রতিটি সতর্কতার সহজ ভাষায় ব্যাখ্যা।",
      },
      {
        en: "Always presented as an indicator, never a definitive verdict.",
        bn: "সর্বদা ইঙ্গিত হিসেবে উপস্থাপিত হবে, চূড়ান্ত সিদ্ধান্ত নয়।",
      },
    ],
  },
  {
    id: "email-templates",
    status: "available",
    href: "/email-templates",
    name: { en: "Professional Email Generator", bn: "প্রফেশনাল ইমেইল জেনারেটর" },
    description: {
      en: "Draft job, internship, leave, and extension emails.",
      bn: "চাকরি, ইন্টার্নশিপ, ছুটি ও এক্সটেনশনের ইমেইল খসড়া তৈরি।",
    },
    category: "career",
    icon: Mail,
    plan: [
      {
        en: "Templates for job applications, internships, leave, and assignment extensions.",
        bn: "চাকরি, ইন্টার্নশিপ, ছুটি ও অ্যাসাইনমেন্ট এক্সটেনশনের টেমপ্লেট।",
      },
      {
        en: "Formal, short, and Bangla formal writing styles.",
        bn: "ফরমাল, সংক্ষিপ্ত ও বাংলা ফরমাল লেখার ধরন।",
      },
      {
        en: "Editable output with copy-to-clipboard.",
        bn: "সম্পাদনাযোগ্য ফলাফল ও ক্লিপবোর্ডে কপি।",
      },
      {
        en: "Open a prepared draft in Gmail where supported.",
        bn: "সমর্থিত হলে Gmail-এ প্রস্তুত খসড়া খুলুন।",
      },
    ],
  },
  {
    id: "voice-notes",
    href: "/voice-notes",
    name: { en: "Voice Notes & Transcription", bn: "ভয়েস নোট ও ট্রান্সক্রিপশন" },
    description: {
      en: "Speak and get text — processed entirely on your device.",
      bn: "কথা বলুন, লেখা পান — সম্পূর্ণ আপনার ডিভাইসেই প্রসেসিং।",
    },
    category: "productivity",
    icon: Mic,
    plan: [
      {
        en: "Browser-based speech recognition for Bengali (bn-BD) and English (en-US).",
        bn: "বাংলা (bn-BD) ও ইংরেজি (en-US)-এর জন্য ব্রাউজার-ভিত্তিক বাচন চেনা।",
      },
      {
        en: "Editable transcript with copy and TXT/PDF export.",
        bn: "সম্পাদনাযোগ্য ট্রান্সক্রিপ্ট, কপি ও TXT/PDF এক্সপোর্ট।",
      },
      {
        en: "Clear messages for unsupported browsers and microphone errors.",
        bn: "অসমর্থিত ব্রাউজার ও মাইক্রোফোন ত্রুটির জন্য পরিষ্কার বার্তা।",
      },
      {
        en: "No audio is ever uploaded to a server.",
        bn: "কোনো অডিও সার্ভারে আপলোড করা হয় না।",
      },
    ],
  },
  {
    id: "productivity-extras",
    href: "/productivity-extras",
    name: { en: "Productivity Extras", bn: "প্রোডাক্টিভিটি এক্সট্রা" },
    description: {
      en: "Typing test, word counter, and CV QR code generator.",
      bn: "টাইপিং টেস্ট, ওয়ার্ড কাউন্টার ও সিভি QR জেনারেটর।",
    },
    category: "productivity",
    icon: Zap,
    plan: [
      {
        en: "60-second typing test with WPM, accuracy, and character counts.",
        bn: "৬০ সেকেন্ডের টাইপিং টেস্ট — WPM, নির্ভুলতা ও অক্ষর গণনা।",
      },
      {
        en: "Word, character, and sentence counter with case conversion.",
        bn: "শব্দ, অক্ষর ও বাক্য গণনা এবং কেস রূপান্তর।",
      },
      {
        en: "QR code generation from a CV or portfolio URL with download.",
        bn: "সিভি বা পোর্টফোলিও URL থেকে QR কোড তৈরি ও ডাউনলোড।",
      },
    ],
  },
]

export function getTool(id: string): Tool {
  const tool = tools.find((candidate) => candidate.id === id)
  if (!tool) {
    throw new Error(`Unknown tool id: ${id}`)
  }
  return tool
}

/** A tool only counts as ready once it has shipped; the rest stay honest. */
export function isToolAvailable(tool: Tool): boolean {
  return tool.status === "available"
}

export function getToolsByCategory(category: ToolCategoryId): Tool[] {
  return tools.filter((tool) => tool.category === category)
}

/** Curated shortcuts shown as "Quick access" — a fixed list, not fake analytics. */
export const quickAccessToolIds = [
  "photo-maker",
  "cv-builder",
  "cgpa-calculator",
  "pdf-studio",
] as const

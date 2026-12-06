import {
  Briefcase,
  Calculator,
  CalendarDays,
  Camera,
  Divide,
  FileSignature,
  FileText,
  Mail,
  Map,
  Mic,
  Percent,
  PiggyBank,
  Scale,
  ShieldAlert,
  Sigma,
  TrendingUp,
  Zap,
} from "lucide-react"
import { translations } from "@/data/translations"
import type { Tool } from "@/types"

export const tools: Tool[] = [
  {
    id: "scientific-calculator",
    href: "/scientific-calculator",
    name: { en: translations.en["calculator.name"], bn: translations.bn["calculator.name"] },
    description: { en: translations.en["calculator.description"], bn: translations.bn["calculator.description"] },
    icon: Calculator,
    status: "available",
    plan: [
      { en: translations.en["calculator.planArithmetic"], bn: translations.bn["calculator.planArithmetic"] },
      { en: translations.en["calculator.planHistory"], bn: translations.bn["calculator.planHistory"] },
    ],
  },
  {
    id: "age-calculator",
    href: "/age-calculator",
    name: { en: translations.en["age.name"], bn: translations.bn["age.name"] },
    description: { en: translations.en["age.description"], bn: translations.bn["age.description"] },
    icon: CalendarDays,
    status: "available",
    plan: [
      { en: translations.en["age.planAge"], bn: translations.bn["age.planAge"] },
      { en: translations.en["age.planCompare"], bn: translations.bn["age.planCompare"] },
    ],
  },
  {
    id: "percentage-calculator",
    href: "/percentage-calculator",
    name: { en: translations.en["percent.name"], bn: translations.bn["percent.name"] },
    description: { en: translations.en["percent.description"], bn: translations.bn["percent.description"] },
    icon: Percent,
    status: "available",
    plan: [
      { en: translations.en["percent.planModes"], bn: translations.bn["percent.planModes"] },
      { en: translations.en["percent.planLive"], bn: translations.bn["percent.planLive"] },
      { en: translations.en["percent.planCopy"], bn: translations.bn["percent.planCopy"] },
    ],
  },
  {
    id: "fraction-calculator",
    href: "/fraction-calculator",
    name: { en: translations.en["fraction.name"], bn: translations.bn["fraction.name"] },
    description: { en: translations.en["fraction.description"], bn: translations.bn["fraction.description"] },
    icon: Divide,
    status: "available",
    plan: [
      { en: translations.en["fraction.planMixed"], bn: translations.bn["fraction.planMixed"] },
      { en: translations.en["fraction.planResults"], bn: translations.bn["fraction.planResults"] },
      { en: translations.en["fraction.planExact"], bn: translations.bn["fraction.planExact"] },
    ],
  },
  {
    id: "ratio-calculator",
    href: "/ratio-calculator",
    name: { en: translations.en["ratio.name"], bn: translations.bn["ratio.name"] },
    description: { en: translations.en["ratio.description"], bn: translations.bn["ratio.description"] },
    icon: Scale,
    status: "available",
    plan: [
      { en: translations.en["ratio.planSimplify"], bn: translations.bn["ratio.planSimplify"] },
      { en: translations.en["ratio.planCompare"], bn: translations.bn["ratio.planCompare"] },
      { en: translations.en["ratio.planShare"], bn: translations.bn["ratio.planShare"] },
    ],
  },
  {
    id: "average-calculator",
    href: "/average-calculator",
    name: { en: translations.en["average.name"], bn: translations.bn["average.name"] },
    description: { en: translations.en["average.description"], bn: translations.bn["average.description"] },
    icon: Sigma,
    status: "available",
    plan: [
      { en: translations.en["average.planPaste"], bn: translations.bn["average.planPaste"] },
      { en: translations.en["average.planChips"], bn: translations.bn["average.planChips"] },
      { en: translations.en["average.planRounded"], bn: translations.bn["average.planRounded"] },
    ],
  },
  {
    id: "profit-loss-calculator",
    href: "/profit-loss-calculator",
    name: { en: translations.en["profitLoss.name"], bn: translations.bn["profitLoss.name"] },
    description: { en: translations.en["profitLoss.description"], bn: translations.bn["profitLoss.description"] },
    icon: TrendingUp,
    status: "available",
    plan: [
      { en: translations.en["profitLoss.planCompare"], bn: translations.bn["profitLoss.planCompare"] },
      { en: translations.en["profitLoss.planFind"], bn: translations.bn["profitLoss.planFind"] },
      { en: translations.en["profitLoss.planSteps"], bn: translations.bn["profitLoss.planSteps"] },
    ],
  },
  {
    id: "savings-calculator",
    href: "/savings-calculator",
    name: { en: "Savings Calculator", bn: "সঞ্চয় ক্যালকুলেটর" },
    description: { en: "Estimate savings growth.", bn: "সঞ্চয়ের বৃদ্ধি অনুমান করুন।" },
    icon: PiggyBank,
    status: "available",
    plan: [],
  },
  {
    id: "photo-maker",
    href: "/photo-maker",
    name: { en: "Photo & Signature Maker", bn: "ফটো ও সিগনেচার মেকার" },
    description: { en: "Prepare job application photos and signatures with exact presets.", bn: "চাকরির আবেদনের জন্য ঠিক প্রিসেটে ছবি ও সিগনেচার তৈরি করুন।" },
    icon: Camera,
    status: "available",
    plan: [],
  },
  {
    id: "pdf-studio",
    href: "/pdf-studio",
    name: { en: "Smart PDF Studio", bn: "স্মার্ট PDF স্টুডিও" },
    description: { en: "Build, merge, and compress PDFs entirely in your browser.", bn: "সম্পূর্ণ ব্রাউজারেই PDF তৈরি, মার্জ ও কম্প্রেস করুন।" },
    icon: FileText,
    status: "available",
    plan: [],
  },
  {
    id: "cv-builder",
    href: "/cv-builder",
    name: { en: "ATS CV Builder", bn: "ATS CV বিল্ডার" },
    description: { en: "Design an ATS-friendly CV with a live A4 preview.", bn: "লাইভ A4 প্রিভিউসহ ATS-বান্ধব সিভি তৈরি করুন।" },
    icon: Briefcase,
    status: "available",
    plan: [],
  },
  {
    id: "cover-page",
    href: "/cover-page",
    name: { en: "Assignment & Lab Report Cover Page Maker", bn: "অ্যাসাইনমেন্ট ও ল্যাব রিপোর্ট কভার পেজ মেকার" },
    description: { en: "Create an academic cover page, preview it live, and download it as an A4 PDF.", bn: "একাডেমিক কভার পেজ তৈরি করুন, সঙ্গে সঙ্গে প্রিভিউ দেখুন এবং A4 PDF ডাউনলোড করুন।" },
    icon: FileSignature,
    status: "available",
    plan: [],
  },
  {
    id: "career-guide",
    href: "/career-guide",
    name: { en: "Career Roadmap", bn: "ক্যারিয়ার রোডম্যাপ" },
    description: { en: "Personalized learning roadmaps with progress tracking.", bn: "অগ্রগতি ট্র্যাকিংসহ ব্যক্তিগত শেখার রোডম্যাপ।" },
    icon: Map,
    status: "available",
    plan: [],
  },
  {
    id: "scam-checker",
    href: "/scam-checker",
    name: { en: "Job Scam Checker", bn: "স্ক্যাম চেকার" },
    description: { en: "Indicator-based risk assessment for job postings.", bn: "চাকরির বিজ্ঞাপনের ঝুঁকির ইঙ্গিত-ভিত্তিক যাচাই।" },
    icon: ShieldAlert,
    status: "available",
    plan: [],
  },
  {
    id: "email-templates",
    href: "/email-templates",
    name: { en: "Professional Email Generator", bn: "প্রফেশনাল ইমেইল জেনারেটর" },
    description: { en: "Draft job, internship, leave, and extension emails.", bn: "চাকরি, ইন্টার্নশিপ, ছুটি ও এক্সটেনশনের ইমেইল খসড়া তৈরি।" },
    icon: Mail,
    status: "available",
    plan: [],
  },
  {
    id: "voice-notes",
    href: "/voice-notes",
    name: { en: "Voice Notes & Transcription", bn: "ভয়েস নোট ও ট্রান্সক্রিপশন" },
    description: { en: "Speak and get text — processed entirely on your device.", bn: "কথা বলুন, লেখা পান — সম্পূর্ণ আপনার ডিভাইসেই প্রসেসিং।" },
    icon: Mic,
    status: "available",
    plan: [],
  },
  {
    id: "productivity-extras",
    href: "/productivity-extras",
    name: { en: "Productivity Extras", bn: "প্রোডাক্টিভিটি এক্সট্রা" },
    description: { en: "Typing test, word counter, and CV QR code generator.", bn: "টাইপিং টেস্ট, ওয়ার্ড কাউন্টার ও সিভি QR জেনারেটর।" },
    icon: Zap,
    status: "available",
    plan: [],
  },
]

export function findTool(id: string): Tool | undefined {
  return tools.find(candidate => candidate.id === id)
}
export function getTool(id: string): Tool {
  const tool = findTool(id)
  if (!tool) throw new Error(`Unknown tool id: ${id}`)
  return tool
}
export function isToolAvailable(tool: Tool): boolean {
  return tool.status === "available"
}
export const quickAccessToolIds = ["photo-maker", "cv-builder", "pdf-studio"] as const

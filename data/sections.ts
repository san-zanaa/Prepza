import {
  BriefcaseBusiness,
  Calculator,
  Coins,
  FileSignature,
  FileText,
  Folder,
  GraduationCap,
  Image,
  Keyboard,
  ListTodo,
  Type,
  type LucideIcon,
} from "lucide-react"
import { getTool } from "@/data/tools"
import { imageHub, imageToolGroups } from "@/data/image-tools/catalog"
import { documentHub, documentTools } from "@/data/document-tools"
import { textToolsHub, textToolIds } from "@/data/text-tools/catalog"
import { productivityHub, productivityToolIds } from "@/data/productivity/catalog"
import type { LocalizedText } from "@/types"

type SubSection = {
  id: string
  label: LocalizedText
  icon?: LucideIcon
  toolIds: readonly string[]
}

type Section = {
  id: string
  label: LocalizedText
  description: LocalizedText
  icon: LucideIcon
  toolIds: readonly string[]
  subsections?: readonly SubSection[]
}

const sectionConfig = [
  {
    id: "student",
    label: { en: "Student Tools", bn: "ছাত্র টুলস" },
    description: { en: "Tools for everyday student work.", bn: "শিক্ষার্থীদের দৈনন্দিন কাজের টুল।" },
    icon: GraduationCap,
    toolIds: ["study-planner", "exam-countdown", "assignment-tracker", "timetable-generator", "homework-tracker", "grade-tracker", "semester-planner"],
  },
  {
    id: "personal",
    label: { en: "Personal Productivity", bn: "ব্যক্তিগত প্রোডাক্টিভিটি" },
    description: { en: "Tools for everyday tasks.", bn: "দৈনন্দিন কাজের টুল।" },
    icon: ListTodo,
    toolIds: [productivityHub.id, ...productivityToolIds],
  },
  {
    id: "calculator",
    label: { en: "Calculator", bn: "ক্যালকুলেটর" },
    description: { en: "Work out everyday calculations.", bn: "দৈনন্দিন হিসাব করুন।" },
    icon: Calculator,
    toolIds: [
      "scientific-calculator",
      "age-calculator",
      "percentage-calculator",
      "fraction-calculator",
      "ratio-calculator",
      "average-calculator",
      "profit-loss-calculator",
    ],
    subsections: [
      {
        id: "math-calculators",
        label: { en: "Math Calculators", bn: "গণিত ক্যালকুলেটর" },
        toolIds: [
          "percentage-calculator",
          "fraction-calculator",
          "ratio-calculator",
          "average-calculator",
        ],
      },
      {
        id: "money-calculators",
        label: { en: "Money Calculators", bn: "অর্থ ক্যালকুলেটর" },
        icon: Coins,
        toolIds: ["profit-loss-calculator", "savings-calculator", "tax-calculator", "salary-calculator"],
      },
      {
        id: "study-calculators",
        label: { en: "Study Calculators", bn: "শিক্ষা ক্যালকুলেটর" },
        icon: GraduationCap,
        toolIds: ["gpa-calculator"],
      },
      {
        id: "date-calculators",
        label: { en: "Date & Time Calculators", bn: "তারিখ ও সময় ক্যালকুলেটর" },
        icon: Calculator,
        toolIds: ["working-days-calculator", "days-between-dates", "countdown-calculator"],
      },
    ],
  },
  {
    id: "pdf",
    label: { en: "PDF Tools", bn: "PDF টুলস" },
    description: { en: "Create, merge, and compress PDFs.", bn: "PDF তৈরি, একত্র ও সংকুচিত করুন।" },
    icon: FileText,
    toolIds: ["pdf-studio", "merge-pdf", "split-pdf", "compress-pdf", "rotate-pdf", "delete-pdf-pages", "extract-pdf-pages", "reorder-pdf-pages", "add-watermark", "sign-pdf", "crop-pdf", "pdf-page-tools", "pdf-security", "protect-pdf", "unlock-pdf"],
    subsections: [{
      id: "pdf-converter",
      label: { en: "PDF Converter", bn: "PDF কনভার্টার" },
      toolIds: ["pdf-to-jpg", "jpg-to-pdf", "word-to-pdf", "pdf-to-word"],
    }],
  },
  {
    id: "image",
    label: { en: "Image & Signature", bn: "ইমেজ ও সিগনেচার" },
    description: { en: "Prepare job photos and signatures.", bn: "চাকরির জন্য ছবি ও স্বাক্ষর তৈরি করুন।" },
    icon: Image,
    toolIds: [imageHub.id, "photo-maker"],
    subsections: imageToolGroups,
  },
  {
    id: "file",
    label: { en: "File & Utility Tools", bn: "ফাইল ও ইউটিলিটি টুলস" },
    description: { en: "Manage files and handle common file tasks.", bn: "ফাইল সাজান ও ফাইলের সাধারণ কাজ করুন।" },
    icon: Folder,
    toolIds: ["zip-extractor", "zip-creator", "file-type-detector", "file-size-checker", "bulk-file-renamer", "duplicate-file-finder", "random-number-generator", "unit-converter"],
  },
  {
    id: "document",
    label: { en: "Document Tools", bn: "ডকুমেন্ট টুলস" },
    description: { en: "Create assignment and lab report covers.", bn: "অ্যাসাইনমেন্ট ও ল্যাব রিপোর্টের কভার তৈরি করুন।" },
    icon: FileSignature,
    toolIds: ["cover-page", documentHub.id, ...documentTools.map((tool) => tool.id)],
  },
  {
    id: "career",
    label: { en: "Job & Career", bn: "জব ও ক্যারিয়ার" },
    description: { en: "Build your CV and prepare for job applications.", bn: "সিভি তৈরি করুন ও চাকরির আবেদনের প্রস্তুতি নিন।" },
    icon: BriefcaseBusiness,
    toolIds: ["cv-builder", "career-guide", "email-templates"],
  },
  {
    id: "text",
    label: { en: "Text Tools", bn: "টেক্সট টুলস" },
    description: { en: "Count and edit text.", bn: "লেখা গুনুন ও সম্পাদনা করুন।" },
    icon: Type,
    toolIds: [textToolsHub.id, ...textToolIds],
  },
  {
    id: "typing",
    label: { en: "Typing Speed", bn: "টাইপিং স্পিড" },
    description: { en: "Practice typing and measure your speed.", bn: "টাইপিং অনুশীলন করুন ও গতি মাপুন।" },
    icon: Keyboard,
    toolIds: ["typing-speed-test"],
  },
] as const satisfies readonly Section[]

export type SectionId = (typeof sectionConfig)[number]["id"]

export const sections = sectionConfig.map((section) => ({
  ...section,
  tools: [...new Set([
    ...section.toolIds,
    ...("subsections" in section ? section.subsections.flatMap((subSection) => subSection.toolIds) : []),
  ])].map(getTool),
  subsections:
    "subsections" in section
      ? section.subsections.map((subSection) => ({
          ...subSection,
          tools: subSection.toolIds.map(getTool),
        }))
      : undefined,
}))

export const sectionsWithTools = sections.filter((section) => section.tools.length > 0)





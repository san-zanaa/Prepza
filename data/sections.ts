import {
  BriefcaseBusiness,
  Calculator,
  CalendarClock,
  Coins,
  FileSignature,
  FileText,
  Folder,
  GraduationCap,
  Image,
  Keyboard,
  ListTodo,
  Sigma,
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
    label: { en: "Student Tools" },
    description: { en: "Tools for everyday student work." },
    icon: GraduationCap,
    toolIds: ["study-planner", "exam-countdown", "assignment-tracker", "timetable-generator", "homework-tracker", "grade-tracker", "semester-planner"],
  },
  {
    id: "personal",
    label: { en: "Personal Productivity" },
    description: { en: "Tools for everyday tasks." },
    icon: ListTodo,
    toolIds: [productivityHub.id, ...productivityToolIds],
  },
  {
    id: "calculator",
    label: { en: "Calculator" },
    description: { en: "Work out everyday calculations." },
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
        label: { en: "Math Calculators" },
        icon: Sigma,
        toolIds: [
          "percentage-calculator",
          "fraction-calculator",
          "ratio-calculator",
          "average-calculator",
        ],
      },
      {
        id: "money-calculators",
        label: { en: "Money Calculators" },
        icon: Coins,
        toolIds: ["profit-loss-calculator", "savings-calculator", "tax-calculator", "salary-calculator"],
      },
      {
        id: "study-calculators",
        label: { en: "Study Calculators" },
        icon: GraduationCap,
        toolIds: ["gpa-calculator"],
      },
      {
        id: "date-calculators",
        label: { en: "Date & Time Calculators" },
        icon: CalendarClock,
        toolIds: ["working-days-calculator", "days-between-dates", "countdown-calculator"],
      },
    ],
  },
  {
    id: "pdf",
    label: { en: "PDF Tools" },
    description: { en: "Create, merge, and compress PDFs." },
    icon: FileText,
    toolIds: ["pdf-studio", "merge-pdf", "split-pdf", "compress-pdf", "rotate-pdf", "delete-pdf-pages", "extract-pdf-pages", "reorder-pdf-pages", "add-watermark", "sign-pdf", "crop-pdf", "pdf-page-tools", "pdf-security", "protect-pdf", "unlock-pdf"],
    subsections: [{
      id: "pdf-converter",
      label: { en: "PDF Converter" },
      toolIds: ["pdf-to-jpg", "jpg-to-pdf", "word-to-pdf", "pdf-to-word"],
    }],
  },
  {
    id: "image",
    label: { en: "Image & Signature" },
    description: { en: "Prepare job photos and signatures." },
    icon: Image,
    toolIds: [imageHub.id, "photo-maker"],
    subsections: imageToolGroups,
  },
  {
    id: "file",
    label: { en: "File & Utility Tools" },
    description: { en: "Manage files and handle common file tasks." },
    icon: Folder,
    toolIds: ["zip-extractor", "zip-creator", "file-type-detector", "file-size-checker", "bulk-file-renamer", "duplicate-file-finder", "random-number-generator", "unit-converter"],
  },
  {
    id: "document",
    label: { en: "Document Tools" },
    description: { en: "Create assignment and lab report covers." },
    icon: FileSignature,
    toolIds: ["cover-page", documentHub.id, ...documentTools.map((tool) => tool.id)],
  },
  {
    id: "career",
    label: { en: "Job & Career" },
    description: { en: "Build your CV and prepare for job applications." },
    icon: BriefcaseBusiness,
    toolIds: ["cv-builder", "career-guide", "email-templates"],
  },
  {
    id: "text",
    label: { en: "Text Tools" },
    description: { en: "Count and edit text." },
    icon: Type,
    toolIds: [textToolsHub.id, ...textToolIds],
  },
  {
    id: "typing",
    label: { en: "Typing Speed" },
    description: { en: "Practice typing and measure your speed." },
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





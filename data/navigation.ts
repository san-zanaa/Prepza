import {
  BriefcaseBusiness,
  Calculator,
  FileText,
  Folder,
  GraduationCap,
  House,
  Image,
  Keyboard,
  ListTodo,
  Timer,
  Type,
  type LucideIcon,
} from "lucide-react"
import type { LocalizedText, NavGroup } from "@/types"

export const workspaceGroup: NavGroup = {
  id: "workspace",
  label: { en: "Workspace", bn: "ওয়ার্কস্পেস" },
  items: [
    {
      href: "/",
      label: { en: "Home", bn: "হোম" },
      icon: House,
    },
    {
      href: "/focus",
      label: { en: "Focus", bn: "ফোকাস" },
      icon: Timer,
    },
  ],
}

type SidebarSection = {
  id: string
  label: LocalizedText
  icon: LucideIcon
  toolIds: readonly string[]
}

export const sidebarSections: readonly SidebarSection[] = [
  {
    id: "student",
    label: { en: "Student Tools", bn: "ছাত্র টুলস" },
    icon: GraduationCap,
    toolIds: [],
  },
  {
    id: "personal",
    label: { en: "Personal Productivity", bn: "ব্যক্তিগত প্রোডাক্টিভিটি" },
    icon: ListTodo,
    toolIds: ["voice-notes", "productivity-extras"],
  },
  {
    id: "calculator",
    label: { en: "Calculator", bn: "ক্যালকুলেটর" },
    icon: Calculator,
    toolIds: ["cgpa-calculator", "calculators"],
  },
  {
    id: "pdf",
    label: { en: "PDF Tools", bn: "PDF টুলস" },
    icon: FileText,
    toolIds: ["pdf-studio"],
  },
  {
    id: "image",
    label: { en: "Image & Signature", bn: "ইমেজ ও সিগনেচার" },
    icon: Image,
    toolIds: ["photo-maker"],
  },
  {
    id: "file",
    label: { en: "File & Utility", bn: "ফাইল ও ইউটিলিটি" },
    icon: Folder,
    toolIds: [],
  },
  {
    id: "document",
    label: { en: "Document Tools", bn: "ডকুমেন্ট টুলস" },
    icon: FileText,
    toolIds: ["cover-page"],
  },
  {
    id: "career",
    label: { en: "Job & Career", bn: "জব ও ক্যারিয়ার" },
    icon: BriefcaseBusiness,
    toolIds: ["cv-builder", "career-guide", "scam-checker", "email-templates"],
  },
  {
    id: "text",
    label: { en: "Text Tools", bn: "টেক্সট টুলস" },
    icon: Type,
    toolIds: [],
  },
  {
    id: "typing",
    label: { en: "Typing Speed", bn: "টাইপিং স্পিড" },
    icon: Keyboard,
    toolIds: [],
  },
]

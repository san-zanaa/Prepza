import {
  Award,
  BadgeCheck,
  Download,
  FileText,
  FileUser,
  FolderKanban,
  GraduationCap,
  Handshake,
  LayoutTemplate,
  LogOut,
  PenLine,
  Send,
  type LucideIcon,
} from "lucide-react"

import type { TranslationKey } from "@/data/translations"
import type { DocKind } from "@/lib/cv-builder"
import type { LetterKind } from "@/lib/letters"

/** Landing-page sections of the CV & Resume Tools dashboard. */
export const suiteCategories = ["career", "letters", "manage"] as const
export type SuiteCategoryId = (typeof suiteCategories)[number]

export const suiteToolIds = [
  "cv",
  "resume",
  "student",
  "fresh",
  "templates",
  "cover-letter",
  "job-application-letter",
  "resignation-letter",
  "reference-letter",
  "export",
  "manager",
] as const
export type SuiteToolId = (typeof suiteToolIds)[number]

export type SuiteTool = {
  id: SuiteToolId
  href: string
  icon: LucideIcon
  nameKey: TranslationKey
  descKey: TranslationKey
  category: SuiteCategoryId
}

export const suiteTools: readonly SuiteTool[] = [
  {
    id: "cv",
    href: "/cv-builder/cv",
    icon: FileUser,
    nameKey: "suite.tools.cv",
    descKey: "suite.descs.cv",
    category: "career",
  },
  {
    id: "resume",
    href: "/cv-builder/resume",
    icon: FileText,
    nameKey: "suite.tools.resume",
    descKey: "suite.descs.resume",
    category: "career",
  },
  {
    id: "student",
    href: "/cv-builder/student",
    icon: GraduationCap,
    nameKey: "suite.tools.student",
    descKey: "suite.descs.student",
    category: "career",
  },
  {
    id: "fresh",
    href: "/cv-builder/fresh",
    icon: BadgeCheck,
    nameKey: "suite.tools.fresh",
    descKey: "suite.descs.fresh",
    category: "career",
  },
  {
    id: "templates",
    href: "/cv-builder/templates",
    icon: LayoutTemplate,
    nameKey: "suite.tools.templates",
    descKey: "suite.descs.templates",
    category: "career",
  },
  {
    id: "cover-letter",
    href: "/cv-builder/cover-letter",
    icon: PenLine,
    nameKey: "suite.tools.coverLetter",
    descKey: "suite.descs.coverLetter",
    category: "letters",
  },
  {
    id: "job-application-letter",
    href: "/cv-builder/job-application-letter",
    icon: Send,
    nameKey: "suite.tools.jobLetter",
    descKey: "suite.descs.jobLetter",
    category: "letters",
  },
  {
    id: "resignation-letter",
    href: "/cv-builder/resignation-letter",
    icon: LogOut,
    nameKey: "suite.tools.resignationLetter",
    descKey: "suite.descs.resignationLetter",
    category: "letters",
  },
  {
    id: "reference-letter",
    href: "/cv-builder/reference-letter",
    icon: Handshake,
    nameKey: "suite.tools.referenceLetter",
    descKey: "suite.descs.referenceLetter",
    category: "letters",
  },
  {
    id: "export",
    href: "/cv-builder/export",
    icon: Download,
    nameKey: "suite.tools.export",
    descKey: "suite.descs.export",
    category: "manage",
  },
  {
    id: "manager",
    href: "/cv-builder/manager",
    icon: FolderKanban,
    nameKey: "suite.tools.manager",
    descKey: "suite.descs.manager",
    category: "manage",
  },
]

export const categoryLabelKeys: Record<SuiteCategoryId, TranslationKey> = {
  career: "suite.category.career",
  letters: "suite.category.letters",
  manage: "suite.category.manage",
}

export const categoryIcons: Record<SuiteCategoryId, LucideIcon> = {
  career: Award,
  letters: PenLine,
  manage: FolderKanban,
}

export function isSuiteTool(value: string): value is SuiteToolId {
  return suiteToolIds.some((id) => id === value)
}

export function getSuiteTool(id: SuiteToolId): SuiteTool {
  const tool = suiteTools.find((candidate) => candidate.id === id)
  if (!tool) throw new Error(`Unknown suite tool: ${id}`)
  return tool
}

/** Editor routes that share the CV document engine. */
const docKindRoutes: Partial<Record<SuiteToolId, DocKind>> = {
  cv: "cv",
  resume: "resume",
  student: "student",
  fresh: "fresh",
}

const letterRoutes: Partial<Record<SuiteToolId, LetterKind>> = {
  "cover-letter": "cover",
  "job-application-letter": "job-application",
  "resignation-letter": "resignation",
  "reference-letter": "reference",
}

export function docKindForTool(id: SuiteToolId): DocKind | null {
  return docKindRoutes[id] ?? null
}

export function letterKindForTool(id: SuiteToolId): LetterKind | null {
  return letterRoutes[id] ?? null
}

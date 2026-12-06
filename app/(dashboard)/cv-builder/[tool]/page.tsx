import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { CvBuilderTool } from "@/components/tools/cv-builder/CvBuilderTool"
import { CvExportTool } from "@/components/tools/cv-suite/CvExportTool"
import { CvManagerTool } from "@/components/tools/cv-suite/CvManagerTool"
import { TemplatesGallery } from "@/components/tools/cv-suite/TemplatesGallery"
import { LetterTool } from "@/components/tools/letters/LetterTool"
import { docKindForTool, isSuiteTool, letterKindForTool } from "@/components/tools/cv-suite/registry"
import { requireSession } from "@/lib/session"

type Props = { params: Promise<{ tool: string }> }

const titles: Record<string, string> = {
  cv: "CV Builder",
  resume: "Resume Builder",
  student: "Student CV Maker",
  fresh: "Fresh Graduate CV Maker",
  templates: "Resume Templates",
  "cover-letter": "Cover Letter Builder",
  "job-application-letter": "Job Application Letter Maker",
  "resignation-letter": "Resignation Letter Maker",
  "reference-letter": "Reference Letter Maker",
  export: "Resume PDF Export",
  manager: "My CVs",
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool } = await params
  if (!isSuiteTool(tool)) return {}
  return { title: titles[tool] ?? "CV & Resume Tools" }
}

export default async function CvSuiteToolPage({ params }: Props) {
  const { tool } = await params
  if (!isSuiteTool(tool)) notFound()

  const docKind = docKindForTool(tool)
  if (docKind) {
    const { user } = await requireSession()
    return <CvBuilderTool userId={user.id} docKind={docKind} />
  }

  const letterKind = letterKindForTool(tool)
  if (letterKind) {
    return <LetterTool kind={letterKind} />
  }

  if (tool === "templates") {
    const { user } = await requireSession()
    return <TemplatesGallery userId={user.id} />
  }

  if (tool === "manager") {
    const { user } = await requireSession()
    return <CvManagerTool userId={user.id} />
  }

  if (tool === "export") {
    const { user } = await requireSession()
    return <CvExportTool userId={user.id} />
  }

  notFound()
}

import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { CvBuilderTool } from "@/components/tools/cv-builder/CvBuilderTool"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = {
  title: getTool("cv-builder").name.en,
}

export default async function CvBuilderPage() {
  const { user } = await requireSession()
  return <CvBuilderTool userId={user.id} />
}

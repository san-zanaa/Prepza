import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { CoverPageTool } from "@/components/tools/cover-page/CoverPageTool"

export const metadata: Metadata = {
  title: getTool("cover-page").name.en,
}

export default function CoverPageMakerPage() {
  return <CoverPageTool />
}

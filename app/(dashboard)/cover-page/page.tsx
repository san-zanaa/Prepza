import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { ToolPlaceholder } from "@/components/tools/ToolPlaceholder"

export const metadata: Metadata = {
  title: getTool("cover-page").name.en,
}

export default function CoverPageMakerPage() {
  return <ToolPlaceholder toolId="cover-page" />
}

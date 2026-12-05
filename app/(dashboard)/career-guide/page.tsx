import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { ToolPlaceholder } from "@/components/tools/ToolPlaceholder"

export const metadata: Metadata = {
  title: getTool("career-guide").name.en,
}

export default function CareerGuidePage() {
  return <ToolPlaceholder toolId="career-guide" />
}

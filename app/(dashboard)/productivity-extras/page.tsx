import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { ToolPlaceholder } from "@/components/tools/ToolPlaceholder"

export const metadata: Metadata = {
  title: getTool("productivity-extras").name.en,
}

export default function ProductivityExtrasPage() {
  return <ToolPlaceholder toolId="productivity-extras" />
}

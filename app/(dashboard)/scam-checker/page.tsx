import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { ToolPlaceholder } from "@/components/tools/ToolPlaceholder"

export const metadata: Metadata = {
  title: getTool("scam-checker").name.en,
}

export default function ScamCheckerPage() {
  return <ToolPlaceholder toolId="scam-checker" />
}

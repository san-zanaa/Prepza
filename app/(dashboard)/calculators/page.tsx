import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { ToolPlaceholder } from "@/components/tools/ToolPlaceholder"

export const metadata: Metadata = {
  title: getTool("calculators").name.en,
}

export default function AgeScoreFeeCalculatorsPage() {
  return <ToolPlaceholder toolId="calculators" />
}

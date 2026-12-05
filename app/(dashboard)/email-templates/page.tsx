import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { ToolPlaceholder } from "@/components/tools/ToolPlaceholder"

export const metadata: Metadata = {
  title: getTool("email-templates").name.en,
}

export default function EmailTemplatesPage() {
  return <ToolPlaceholder toolId="email-templates" />
}

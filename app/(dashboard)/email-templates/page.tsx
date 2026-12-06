import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { EmailGenerator } from "@/components/tools/email-generator/EmailGenerator"

export const metadata: Metadata = {
  title: getTool("email-templates").name.en,
}

export default function EmailTemplatesPage() {
  return <EmailGenerator />
}

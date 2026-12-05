import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { ToolPlaceholder } from "@/components/tools/ToolPlaceholder"

export const metadata: Metadata = {
  title: getTool("voice-notes").name.en,
}

export default function VoiceNotesPage() {
  return <ToolPlaceholder toolId="voice-notes" />
}

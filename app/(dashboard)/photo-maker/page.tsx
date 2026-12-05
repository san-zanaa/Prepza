import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { ToolPlaceholder } from "@/components/tools/ToolPlaceholder"

export const metadata: Metadata = {
  title: getTool("photo-maker").name.en,
}

export default function PhotoMakerPage() {
  return <ToolPlaceholder toolId="photo-maker" />
}

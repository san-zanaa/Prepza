import type { Metadata } from "next"
import { CharacterCounterTool } from "@/components/tools/text-tools/CharacterCounterTool"

export const metadata: Metadata = { title: "Character Counter" }

export default function Page() {
  return <CharacterCounterTool />
}

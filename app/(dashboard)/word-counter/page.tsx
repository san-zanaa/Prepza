import type { Metadata } from "next"
import { WordCounterTool } from "@/components/tools/text-tools/WordCounterTool"

export const metadata: Metadata = { title: "Word Counter" }

export default function Page() {
  return <WordCounterTool />
}

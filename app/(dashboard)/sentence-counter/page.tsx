import type { Metadata } from "next"
import { SentenceCounterTool } from "@/components/tools/text-tools/SentenceCounterTool"

export const metadata: Metadata = { title: "Sentence Counter" }

export default function Page() {
  return <SentenceCounterTool />
}

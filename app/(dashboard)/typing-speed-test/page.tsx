import type { Metadata } from "next"
import { TypingSpeedPage } from "@/components/tools/productivity-extras/TypingSpeedPage"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("typing-speed-test").name.en }

export default function Page() {
  return <TypingSpeedPage />
}

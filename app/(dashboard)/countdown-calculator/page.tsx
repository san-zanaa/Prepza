import type { Metadata } from "next"
import { CountdownTool } from "@/components/tools/countdown-calculator/CountdownTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = {
  title: getTool("countdown-calculator").name.en,
}
export default function Page() {
  return <CountdownTool />
}

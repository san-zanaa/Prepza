import type { Metadata } from "next"
import { FindReplaceTool } from "@/components/tools/text-tools/FindReplaceTool"

export const metadata: Metadata = { title: "Find & Replace" }

export default function Page() {
  return <FindReplaceTool />
}

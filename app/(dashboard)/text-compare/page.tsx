import type { Metadata } from "next"
import { TextCompareTool } from "@/components/tools/text-tools/TextCompareTool"

export const metadata: Metadata = { title: "Text Compare" }

export default function Page() {
  return <TextCompareTool />
}

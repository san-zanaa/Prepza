import type { Metadata } from "next"
import { TextSorterTool } from "@/components/tools/text-tools/TextSorterTool"

export const metadata: Metadata = { title: "Text Sorter" }

export default function Page() {
  return <TextSorterTool />
}

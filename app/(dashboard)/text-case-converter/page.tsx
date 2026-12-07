import type { Metadata } from "next"
import { CaseConverterTool } from "@/components/tools/text-tools/CaseConverterTool"

export const metadata: Metadata = { title: "Text Case Converter" }

export default function Page() {
  return <CaseConverterTool />
}

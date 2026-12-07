import type { Metadata } from "next"
import { ReverseTextTool } from "@/components/tools/text-tools/ReverseTextTool"

export const metadata: Metadata = { title: "Reverse Text" }

export default function Page() {
  return <ReverseTextTool />
}

import type { Metadata } from "next"
import { MergePdfTool } from "@/components/tools/merge-pdf/MergePdfTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("merge-pdf").name.en }
export default function Page() {
  return <MergePdfTool />
}

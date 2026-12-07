import type { Metadata } from "next"
import { CompressPdfTool } from "@/components/tools/compress-pdf/CompressPdfTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("compress-pdf").name.en }
export default function Page() {
  return <CompressPdfTool />
}

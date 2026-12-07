import type { Metadata } from "next"
import { SplitPdfTool } from "@/components/tools/split-pdf/SplitPdfTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("split-pdf").name.en }
export default function Page() { return <SplitPdfTool /> }

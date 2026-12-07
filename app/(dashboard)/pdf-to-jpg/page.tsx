import type { Metadata } from "next"
import { PdfToJpgTool } from "@/components/tools/pdf-to-jpg/PdfToJpgTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("pdf-to-jpg").name.en }
export default function Page() { return <PdfToJpgTool /> }

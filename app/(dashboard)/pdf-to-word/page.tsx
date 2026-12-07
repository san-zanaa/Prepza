import type { Metadata } from "next"
import { PdfToWordTool } from "@/components/tools/pdf-to-word/PdfToWordTool"
import { getTool } from "@/data/tools"
export const metadata: Metadata = { title: getTool("pdf-to-word").name.en }
export default function Page() { return <PdfToWordTool /> }

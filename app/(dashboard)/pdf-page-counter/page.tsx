import type { Metadata } from "next"
import { PdfPageCounterTool } from "@/components/tools/pdf-page-counter/PdfPageCounterTool"
import { getTool } from "@/data/tools"
export const metadata: Metadata = { title: getTool("pdf-page-counter").name.en }
export default function Page() { return <PdfPageCounterTool /> }

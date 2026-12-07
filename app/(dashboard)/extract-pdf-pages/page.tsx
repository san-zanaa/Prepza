import type { Metadata } from "next"
import { ExtractPdfPagesTool } from "@/components/tools/extract-pdf-pages/ExtractPdfPagesTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("extract-pdf-pages").name.en }
export default function Page() { return <ExtractPdfPagesTool /> }

import type { Metadata } from "next"
import { PdfSecurityTool } from "@/components/tools/pdf-security-tools/PdfSecurityTool"
import { getTool } from "@/data/tools"
export const metadata: Metadata = { title: getTool("protect-pdf").name.en }
export default function Page() { return <PdfSecurityTool mode="protect" /> }

import type { Metadata } from "next"
import { ReorderPdfPagesTool } from "@/components/tools/reorder-pdf-pages/ReorderPdfPagesTool"
import { getTool } from "@/data/tools"
export const metadata: Metadata = { title: getTool("reorder-pdf-pages").name.en }
export default function Page() { return <ReorderPdfPagesTool /> }

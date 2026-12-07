import type { Metadata } from "next"
import { DeletePdfPagesTool } from "@/components/tools/delete-pdf-pages/DeletePdfPagesTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("delete-pdf-pages").name.en }
export default function Page() { return <DeletePdfPagesTool /> }

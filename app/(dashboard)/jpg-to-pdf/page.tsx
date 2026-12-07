import type { Metadata } from "next"
import { JpgToPdfTool } from "@/components/tools/jpg-to-pdf/JpgToPdfTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("jpg-to-pdf").name.en }
export default function Page() { return <JpgToPdfTool /> }

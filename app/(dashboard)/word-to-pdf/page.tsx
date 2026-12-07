import type { Metadata } from "next"
import { WordToPdfTool } from "@/components/tools/word-to-pdf/WordToPdfTool"
import { getTool } from "@/data/tools"
export const metadata: Metadata = { title: getTool("word-to-pdf").name.en }
export default function Page() { return <WordToPdfTool /> }

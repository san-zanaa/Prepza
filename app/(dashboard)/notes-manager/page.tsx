import type { Metadata } from "next"
import { NotesManagerTool } from "@/components/tools/productivity/NotesManagerTool"
export const metadata: Metadata = { title: "Notes Manager" }
export default function Page(){ return <NotesManagerTool /> }

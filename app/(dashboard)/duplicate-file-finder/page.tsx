import type { Metadata } from "next"
import { DuplicateFileFinderTool } from "@/components/tools/duplicate-file-finder/DuplicateFileFinderTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("duplicate-file-finder").name.en }

export default function Page() {
  return <DuplicateFileFinderTool />
}

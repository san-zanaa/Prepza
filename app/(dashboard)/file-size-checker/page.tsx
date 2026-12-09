import type { Metadata } from "next"
import { FileSizeCheckerTool } from "@/components/tools/file-size-checker/FileSizeCheckerTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("file-size-checker").name.en }

export default function Page() {
  return <FileSizeCheckerTool />
}

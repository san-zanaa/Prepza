import type { Metadata } from "next"
import { FileTypeDetectorTool } from "@/components/tools/file-type-detector/FileTypeDetectorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("file-type-detector").name.en }

export default function Page() {
  return <FileTypeDetectorTool />
}

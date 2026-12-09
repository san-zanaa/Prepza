import type { Metadata } from "next"
import { ZipExtractorTool } from "@/components/tools/zip-extractor/ZipExtractorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("zip-extractor").name.en }
export default function Page() {
  return <ZipExtractorTool />
}

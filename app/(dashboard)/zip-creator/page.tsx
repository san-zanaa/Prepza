import type { Metadata } from "next"
import { ZipCreatorTool } from "@/components/tools/zip-creator/ZipCreatorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("zip-creator").name.en }
export default function Page() {
  return <ZipCreatorTool />
}

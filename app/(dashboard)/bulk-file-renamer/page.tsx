import type { Metadata } from "next"
import { BulkFileRenamerTool } from "@/components/tools/bulk-file-renamer/BulkFileRenamerTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("bulk-file-renamer").name.en }

export default function Page() {
  return <BulkFileRenamerTool />
}

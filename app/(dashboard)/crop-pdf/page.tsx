import type { Metadata } from "next"
import { CropPdfTool } from "@/components/tools/crop-pdf/CropPdfTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("crop-pdf").name.en }

export default function Page() {
  return <CropPdfTool />
}

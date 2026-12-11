import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { PdfStudioHub } from "@/components/tools/pdf-studio/PdfStudioHub"

export const metadata: Metadata = {
  title: getTool("pdf-studio").name.en,
}

export default function PdfStudioPage() {
  return <PdfStudioHub />
}

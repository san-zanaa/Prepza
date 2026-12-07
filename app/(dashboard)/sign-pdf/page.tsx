import type { Metadata } from "next"
import { SignPdfTool } from "@/components/tools/sign-pdf/SignPdfTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("sign-pdf").name.en }

export default function Page() {
  return <SignPdfTool />
}

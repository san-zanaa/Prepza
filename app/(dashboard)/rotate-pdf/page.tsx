import type { Metadata } from "next"
import { RotatePdfTool } from "@/components/tools/rotate-pdf/RotatePdfTool"
export const metadata: Metadata = { title: "Rotate PDF" }
export default function Page() { return <RotatePdfTool /> }

import type { Metadata } from "next"
import { LeaveTool } from "@/components/tools/document-tools/LeaveTool"

export const metadata: Metadata = { title: "Leave Application Maker" }

export default function LeaveApplicationPage() {
  return <LeaveTool />
}

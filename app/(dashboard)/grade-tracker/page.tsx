import type { Metadata } from "next"
import { GradeTrackerTool } from "@/components/tools/grade-tracker/GradeTrackerTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("grade-tracker").name.en }

export default function Page() {
  return <GradeTrackerTool />
}

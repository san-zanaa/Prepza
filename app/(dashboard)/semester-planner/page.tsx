import type { Metadata } from "next"
import { SemesterPlannerTool } from "@/components/tools/semester-planner/SemesterPlannerTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("semester-planner").name.en }

export default function Page() {
  return <SemesterPlannerTool />
}

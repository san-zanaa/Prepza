import type { Metadata } from "next"
import { StudyPlannerTool } from "@/components/tools/study-planner/StudyPlannerTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("study-planner").name.en }

export default function Page() {
  return <StudyPlannerTool />
}

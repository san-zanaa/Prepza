import type { Metadata } from "next"
import { HomeworkTrackerTool } from "@/components/tools/homework-tracker/HomeworkTrackerTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("homework-tracker").name.en }

export default function Page() {
  return <HomeworkTrackerTool />
}

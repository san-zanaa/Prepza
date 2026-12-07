import type { Metadata } from "next"
import { AssignmentTrackerTool } from "@/components/tools/assignment-tracker/AssignmentTrackerTool"
import { getTool } from "@/data/tools"
export const metadata: Metadata = { title: getTool("assignment-tracker").name.en }
export default function Page() { return <AssignmentTrackerTool /> }

import type { Metadata } from "next"
import { GoalTrackerTool } from "@/components/tools/productivity/GoalTrackerTool"
export const metadata: Metadata = { title: "Goal Tracker" }
export default function Page(){ return <GoalTrackerTool /> }

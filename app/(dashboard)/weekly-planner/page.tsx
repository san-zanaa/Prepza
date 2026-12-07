import type { Metadata } from "next"
import { WeeklyPlannerTool } from "@/components/tools/productivity/WeeklyPlannerTool"
export const metadata: Metadata = { title: "Weekly Planner" }
export default function Page(){ return <WeeklyPlannerTool /> }

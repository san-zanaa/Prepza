import type { Metadata } from "next"
import { DailyPlannerTool } from "@/components/tools/productivity/DailyPlannerTool"
export const metadata: Metadata = { title: "Daily Planner" }
export default function Page(){ return <DailyPlannerTool /> }

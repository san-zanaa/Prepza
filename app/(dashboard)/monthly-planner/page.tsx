import type { Metadata } from "next"
import { MonthlyPlannerTool } from "@/components/tools/productivity/MonthlyPlannerTool"
export const metadata: Metadata = { title: "Monthly Planner" }
export default function Page(){ return <MonthlyPlannerTool /> }

import type { Metadata } from "next"
import { HabitTrackerTool } from "@/components/tools/productivity/HabitTrackerTool"
export const metadata: Metadata = { title: "Habit Tracker" }
export default function Page(){ return <HabitTrackerTool /> }

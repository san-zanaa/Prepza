import type { Metadata } from "next"
import { ReminderManagerTool } from "@/components/tools/productivity/ReminderManagerTool"
export const metadata: Metadata = { title: "Reminder Manager" }
export default function Page(){ return <ReminderManagerTool /> }

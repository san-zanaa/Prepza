import type { Metadata } from "next"
import { WorkingDaysTool } from "@/components/tools/working-days-calculator/WorkingDaysTool"
import { getTool } from "@/data/tools"
export const metadata: Metadata = {
  title: getTool("working-days-calculator").name.en,
}
export default function Page() {
  return <WorkingDaysTool />
}

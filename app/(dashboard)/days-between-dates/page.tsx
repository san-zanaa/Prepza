import type { Metadata } from "next"
import { DaysBetweenDatesTool } from "@/components/tools/days-between-dates/DaysBetweenDatesTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = {
  title: getTool("days-between-dates").name.en,
}

export default function Page() {
  return <DaysBetweenDatesTool />
}

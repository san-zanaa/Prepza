import type { Metadata } from "next"
import { TimetableGeneratorTool } from "@/components/tools/timetable-generator/TimetableGeneratorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("timetable-generator").name.en }

export default function Page() {
  return <TimetableGeneratorTool />
}

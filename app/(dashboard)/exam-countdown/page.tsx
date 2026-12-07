import type { Metadata } from "next"
import { ExamCountdownTool } from "@/components/tools/exam-countdown/ExamCountdownTool"
import { getTool } from "@/data/tools"
export const metadata: Metadata = { title: getTool("exam-countdown").name.en }
export default function Page() { return <ExamCountdownTool /> }

import type { Metadata } from "next"
import { GpaCalculatorTool } from "@/components/tools/gpa-calculator/GpaCalculatorTool"
export const metadata: Metadata = { title: "GPA Calculator" }
export default function Page() { return <GpaCalculatorTool /> }

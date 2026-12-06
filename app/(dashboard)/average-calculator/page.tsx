import type { Metadata } from "next"

import { AverageCalculatorTool } from "@/components/tools/average-calculator/AverageCalculatorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = {
  title: getTool("average-calculator").name.en,
}

export default function AverageCalculatorPage() {
  return <AverageCalculatorTool />
}

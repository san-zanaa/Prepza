import type { Metadata } from "next"

import { PercentageCalculatorTool } from "@/components/tools/percentage-calculator/PercentageCalculatorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = {
  title: getTool("percentage-calculator").name.en,
}

export default function PercentageCalculatorPage() {
  return <PercentageCalculatorTool />
}

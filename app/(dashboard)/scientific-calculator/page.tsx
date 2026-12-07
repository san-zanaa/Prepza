import type { Metadata } from "next"

import { ScientificCalculatorTool } from "@/components/tools/scientific-calculator/ScientificCalculatorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = {
  title: getTool("scientific-calculator").name.en,
}

export default function ScientificCalculatorPage() {
  return <ScientificCalculatorTool />
}

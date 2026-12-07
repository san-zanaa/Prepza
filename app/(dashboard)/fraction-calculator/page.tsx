import type { Metadata } from "next"

import { FractionCalculatorTool } from "@/components/tools/fraction-calculator/FractionCalculatorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = {
  title: getTool("fraction-calculator").name.en,
}

export default function FractionCalculatorPage() {
  return <FractionCalculatorTool />
}

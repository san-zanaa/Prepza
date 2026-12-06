import type { Metadata } from "next"

import { AgeCalculatorTool } from "@/components/tools/age-calculator/AgeCalculatorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = {
  title: getTool("age-calculator").name.en,
}

export default function AgeCalculatorPage() {
  return <AgeCalculatorTool />
}

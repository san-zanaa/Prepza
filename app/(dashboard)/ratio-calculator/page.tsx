import type { Metadata } from "next"

import { RatioCalculatorTool } from "@/components/tools/ratio-calculator/RatioCalculatorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = {
  title: getTool("ratio-calculator").name.en,
}

export default function RatioCalculatorPage() {
  return <RatioCalculatorTool />
}

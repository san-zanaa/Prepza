import type { Metadata } from "next"

import { ProfitLossCalculatorTool } from "@/components/tools/profit-loss-calculator/ProfitLossCalculatorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = {
  title: getTool("profit-loss-calculator").name.en,
}

export default function ProfitLossCalculatorPage() {
  return <ProfitLossCalculatorTool />
}

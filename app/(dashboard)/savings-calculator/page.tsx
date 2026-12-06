import type { Metadata } from "next"

import { SavingsCalculatorTool } from "@/components/tools/savings-calculator/SavingsCalculatorTool"

export const metadata: Metadata = {
  title: "Savings Calculator",
  description: "Estimate savings growth.",
}

export default function Page() {
  return <SavingsCalculatorTool />
}

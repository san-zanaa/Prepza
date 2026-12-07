import type { Metadata } from "next"
import { SalaryCalculatorTool } from "@/components/tools/salary-calculator/SalaryCalculatorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = {
  title: getTool("salary-calculator").name.en,
}

export default function SalaryCalculatorPage() {
  return <SalaryCalculatorTool />
}

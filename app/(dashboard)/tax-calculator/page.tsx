import type { Metadata } from "next"
import { TaxCalculatorTool } from "@/components/tools/tax-calculator/TaxCalculatorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("tax-calculator").name.en }

export default function TaxCalculatorPage() {
  return <TaxCalculatorTool />
}

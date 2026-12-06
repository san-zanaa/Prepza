import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { ProductivityExtrasTool } from "@/components/tools/productivity-extras/ProductivityExtrasTool"

export const metadata: Metadata = {
  title: getTool("productivity-extras").name.en,
}

export default function ProductivityExtrasPage() {
  return <ProductivityExtrasTool />
}

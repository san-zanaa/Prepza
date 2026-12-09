import type { Metadata } from "next"

import { UnitConverterTool } from "@/components/tools/unit-converter/UnitConverterTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("unit-converter").name.en }

export default function Page() {
  return <UnitConverterTool />
}

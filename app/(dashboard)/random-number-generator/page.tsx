import type { Metadata } from "next"

import { RandomNumberGeneratorTool } from "@/components/tools/random-number-generator/RandomNumberGeneratorTool"
import { getTool } from "@/data/tools"

export const metadata: Metadata = { title: getTool("random-number-generator").name.en }

export default function Page() {
  return <RandomNumberGeneratorTool />
}

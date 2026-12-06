import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { CareerGuideTool } from "@/components/tools/career-guide/CareerGuideTool"

export const metadata: Metadata = {
  title: getTool("career-guide").name.en,
}

export default function CareerGuidePage() {
  return <CareerGuideTool />
}

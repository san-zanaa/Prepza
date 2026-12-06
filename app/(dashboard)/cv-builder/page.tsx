import type { Metadata } from "next"

import { CvSuiteDashboard } from "@/components/tools/cv-suite/CvSuiteDashboard"

export const metadata: Metadata = {
  title: "CV & Resume Tools",
}

export default function CvBuilderPage() {
  return <CvSuiteDashboard />
}

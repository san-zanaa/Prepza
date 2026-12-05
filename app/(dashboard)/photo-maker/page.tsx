import type { Metadata } from "next"

import { getTool } from "@/data/tools"
import { PhotoMakerTool } from "@/components/tools/photo-maker/PhotoMakerTool"

export const metadata: Metadata = {
  title: getTool("photo-maker").name.en,
}

export default function PhotoMakerPage() {
  return <PhotoMakerTool />
}

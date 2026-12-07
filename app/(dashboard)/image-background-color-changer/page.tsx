import type { Metadata } from "next"
import { ImageToolPage } from "@/components/tools/image-tools/ImageToolPage"
import { getTool } from "@/data/tools"

const id = "image-background-color-changer"
const tool = getTool(id)

export const metadata: Metadata = {
  title: tool.name.en,
  description: tool.description.en,
}

export default function Page() {
  return <ImageToolPage id={id} />
}

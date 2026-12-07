import type { Metadata } from "next"
import { ImageToolsGrid } from "@/components/tools/image-tools/ImageToolsGrid"
import { imageHub } from "@/data/image-tools/catalog"

export const metadata: Metadata = {
  title: imageHub.name.en,
  description: imageHub.description.en,
}

export default function Page() {
  return <ImageToolsGrid />
}

import type { Metadata } from "next"
import { TextToolsGrid } from "@/components/tools/text-tools/TextToolsGrid"
import { textToolsHub } from "@/data/text-tools/catalog"

export const metadata: Metadata = {
  title: textToolsHub.name.en,
  description: textToolsHub.description.en,
}

export default function Page() {
  return <TextToolsGrid />
}

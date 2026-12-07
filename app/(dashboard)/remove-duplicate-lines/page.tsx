import type { Metadata } from "next"
import { RemoveDuplicateLinesTool } from "@/components/tools/text-tools/RemoveDuplicateLinesTool"

export const metadata: Metadata = { title: "Remove Duplicate Lines" }

export default function Page() {
  return <RemoveDuplicateLinesTool />
}

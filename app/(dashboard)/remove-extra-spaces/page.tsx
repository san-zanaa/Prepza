import type { Metadata } from "next"
import { RemoveExtraSpacesTool } from "@/components/tools/text-tools/RemoveExtraSpacesTool"

export const metadata: Metadata = { title: "Remove Extra Spaces" }

export default function Page() {
  return <RemoveExtraSpacesTool />
}

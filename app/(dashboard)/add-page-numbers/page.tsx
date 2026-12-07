import type { Metadata } from "next"
import { AddPageNumbersTool } from "@/components/tools/add-page-numbers/AddPageNumbersTool"
import { getTool } from "@/data/tools"
export const metadata: Metadata = { title: getTool("add-page-numbers").name.en }
export default function Page() { return <AddPageNumbersTool /> }

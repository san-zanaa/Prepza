import type { Metadata } from "next"
import { AddWatermarkTool } from "@/components/tools/add-watermark/AddWatermarkTool"
import { getTool } from "@/data/tools"
export const metadata: Metadata = { title: getTool("add-watermark").name.en }
export default function Page() { return <AddWatermarkTool /> }

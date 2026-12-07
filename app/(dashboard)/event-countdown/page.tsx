import type { Metadata } from "next"
import { EventCountdownTool } from "@/components/tools/productivity/EventCountdownTool"
export const metadata: Metadata = { title: "Event Countdown" }
export default function Page(){ return <EventCountdownTool /> }

import type { Metadata } from "next"
import { ProductivityDashboard } from "@/components/tools/productivity/ProductivityDashboard"
export const metadata: Metadata = { title: "Personal Productivity" }
export default function Page(){ return <ProductivityDashboard /> }

"use client"
import { useState } from "react"
import { AddPageNumbersTool } from "@/components/tools/add-page-numbers/AddPageNumbersTool"
import { PdfPageCounterTool } from "@/components/tools/pdf-page-counter/PdfPageCounterTool"

export function PdfPageToolsTool() {
  const [tab, setTab] = useState<"numbers"|"counter">("numbers")
  return (
    <div>
      <div className="flex gap-2 mb-4">
        <button onClick={()=>setTab("numbers")}>Add Page Numbers</button>
        <button onClick={()=>setTab("counter")}>PDF Page Counter</button>
      </div>
      {tab==="numbers" ? <AddPageNumbersTool/> : <PdfPageCounterTool/>}
    </div>
  )
}

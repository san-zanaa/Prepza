"use client"

import { useState } from "react"
import { SegmentedControl } from "@/components/tools/calc-kit/CalcShell"
import { StudyCalculator } from "@/components/tools/study-kit/StudyCalculator"

export function GpaCalculatorTool() {
  const [mode, setMode] = useState<"gpa" | "cgpa">("gpa")
  return (
    <div className="space-y-4">
      <SegmentedControl label="GPA / CGPA" value={mode} onChange={setMode} options={[{ id: "gpa", label: "GPA" }, { id: "cgpa", label: "CGPA" }]} />
      <StudyCalculator kind={mode} />
    </div>
  )
}

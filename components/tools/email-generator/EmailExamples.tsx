import { useId, useState } from "react"

import { Card } from "@/components/ui/card"
import { examples } from "@/data/email-generator/examples"
import type { Category } from "@/data/email-generator/schema"
import { generateEmail } from "@/lib/email-generator/templates"
import { selectClass, useEmailText } from "./shared"

export function EmailExamples({ category }: { category: Category }) {
  const { label, language } = useEmailText()
  const id = useId()
  const [scenario, setScenario] = useState(0)
  const options = examples[category]
  const example = options[scenario]
  const draft = generateEmail(
    category,
    language === "bn" ? "banglaFormal" : example.style,
    {
      ...example.values,
      ...(language === "bn" ? example.banglaValues : undefined),
    }
  )
  // Show the greeting and first two content paragraphs so examples stay easy to scan.
  const excerpt = draft.body.split("\n\n").slice(0, 3).join("\n\n")
  return (
    <Card className="min-w-0 space-y-3 p-4 sm:p-5">
      <div>
        <h2 className="font-semibold">{label("examples")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {label(`${category}Desc`)}
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={id} className="block text-sm font-medium">
          {label("scenario")}
        </label>
        <select
          id={id}
          className={selectClass}
          value={scenario}
          onChange={(event) => setScenario(Number(event.target.value))}
        >
          {options.map((option, index) => (
            <option key={option.label} value={index}>
              {label(option.label)}
            </option>
          ))}
        </select>
      </div>
      <div
        lang={language}
        className="space-y-2 rounded-lg border border-border bg-background p-3 text-sm"
      >
        <p className="font-semibold wrap-break-word">{draft.subject}</p>
        <p className="wrap-break-word whitespace-pre-wrap text-muted-foreground">
          {excerpt}
        </p>
      </div>
      <p className="text-xs text-muted-foreground">
        {label("recommended")} ·{" "}
        {label(language === "bn" ? "banglaFormal" : example.style)}.{" "}
        {label("exampleHint")}
      </p>
    </Card>
  )
}

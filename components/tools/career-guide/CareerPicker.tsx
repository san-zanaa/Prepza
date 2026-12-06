import { useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { careers, groups, type CareerGroup } from "@/data/career-guide/catalog"
import { hasCurriculum } from "@/lib/career-guide/roadmap"
import { Choice, Field, useCareerText, useFieldName } from "./shared"

export function CareerPicker({
  selected,
  onChange,
}: {
  selected: string
  onChange: (id: string) => void
}) {
  const [query, setQuery] = useState("")
  const { label, language } = useCareerText()
  const radio = useFieldName("career")
  const search = query.trim().toLocaleLowerCase()
  const matches = careers.filter(({ title, focus, group }) =>
    [
      title.en,
      title.bn,
      focus.en,
      focus.bn,
      groups[group].en,
      groups[group].bn,
    ].some((value) => value.toLocaleLowerCase().includes(search))
  )
  return (
    <div className="space-y-4">
      <Field label={label("search")}>
        <span className="relative block">
          <Search
            aria-hidden
            className="absolute top-3.5 left-3 size-4 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-9"
          />
        </span>
      </Field>
      {!matches.length && (
        <p role="status" className="text-sm text-muted-foreground">
          {label("noResults")}
        </p>
      )}
      <div
        className="max-h-96 space-y-4 overflow-y-auto px-1 py-1"
        tabIndex={0}
        role="region"
        aria-label={label("target")}
      >
        {(Object.keys(groups) as CareerGroup[]).map((group) => {
          const items = matches.filter((career) => career.group === group)
          if (!items.length) return null
          return (
            <fieldset className="space-y-2" key={group}>
              <legend className="text-sm font-semibold">
                {groups[group][language]}
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {items.map((career) => (
                  <Choice
                    key={career.id}
                    name={radio}
                    checked={selected === career.id}
                    onChange={() => onChange(career.id)}
                  >
                    <span className="block font-medium">
                      {career.title[language]}
                    </span>
                    <span className="block text-muted-foreground">
                      {career.focus[language]}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {label(
                        hasCurriculum(career.id) ? "dedicated" : "startingPlan"
                      )}
                    </span>
                  </Choice>
                ))}
              </div>
            </fieldset>
          )
        })}
      </div>
      <Choice
        name={radio}
        checked={selected === "custom"}
        onChange={() => onChange("custom")}
      >
        {label("custom")}
      </Choice>
    </div>
  )
}

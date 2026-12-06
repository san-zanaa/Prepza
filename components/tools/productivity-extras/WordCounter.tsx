import { useCallback, useId, useMemo, useRef, useState } from "react"
import { Clipboard, Download, TextCursorInput, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { downloadBlob } from "@/lib/photo-maker"
import {
  analyzeText,
  lowercase,
  uppercase,
} from "@/lib/productivity-extras/text"
import {
  ClearTextDialog,
  CounterToast,
  type CounterNotice,
} from "./CounterFeedback"
import { action, editorClass, Metrics, useProductivityText } from "./shared"

export function WordCounter() {
  const { label, number } = useProductivityText()
  const id = useId()
  const editor = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState("")
  const [confirm, setConfirm] = useState(false)
  const [notice, setNotice] = useState<CounterNotice | null>(null)
  const stats = useMemo(() => analyzeText(text), [text])
  const dismiss = useCallback(() => setNotice(null), [])

  function selectText() {
    editor.current?.focus()
    editor.current?.select()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setNotice({ key: "copied" })
    } catch {
      selectText()
      setNotice({ key: "copyError" })
    }
  }

  function download() {
    try {
      downloadBlob(
        new Blob([text], { type: "text/plain;charset=utf-8" }),
        "prepza-text.txt"
      )
    } catch {
      setNotice({ key: "downloadError" })
    }
  }

  return (
    <Card className="min-w-0 space-y-5 p-4 sm:p-6">
      <header>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
          {label("counter")}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {label("counterDescription")}
        </p>
      </header>
      <div className="grid min-w-0 items-start gap-4 min-[1100px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 space-y-2">
          <label htmlFor={id} className="block text-sm font-medium">
            {label("text")}
          </label>
          <textarea
            ref={editor}
            id={id}
            dir="auto"
            rows={9}
            placeholder={label("textPlaceholder")}
            value={text}
            className={editorClass}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        <section aria-label={label("statistics")} className="space-y-2">
          <h3 className="text-sm font-medium">{label("statistics")}</h3>
          <Metrics
            items={[
              { label: label("words"), value: number(stats.words) },
              { label: label("sentences"), value: number(stats.sentences) },
              { label: label("characters"), value: number(stats.characters) },
              {
                label: label("withoutWhitespace"),
                value: number(stats.withoutWhitespace),
              },
            ]}
          />
        </section>
      </div>
      <div
        aria-label={label("textActions")}
        role="group"
        className="flex flex-wrap gap-2"
      >
        <Button
          type="button"
          variant="outline"
          className={action}
          disabled={!text}
          onClick={() => setText(uppercase)}
        >
          {label("uppercase")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={action}
          disabled={!text}
          onClick={() => setText(lowercase)}
        >
          {label("lowercase")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={action}
          disabled={!text}
          onClick={selectText}
        >
          <TextCursorInput aria-hidden />
          {label("selectAll")}
        </Button>
        <Button
          type="button"
          className={action}
          disabled={!text}
          onClick={() => void copy()}
        >
          <Clipboard aria-hidden />
          {label("copy")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={action}
          disabled={!text}
          onClick={download}
        >
          <Download aria-hidden />
          {label("download")}
        </Button>
        <Button
          type="button"
          variant="destructive"
          className={action}
          disabled={!text}
          onClick={() => setConfirm(true)}
        >
          <Trash2 aria-hidden />
          {label("clear")}
        </Button>
      </div>
      <details className="border-t border-border pt-3 text-sm">
        <summary className="w-fit cursor-pointer font-medium">
          {label("counting")}
        </summary>
        <p className="mt-2 max-w-prose leading-relaxed text-muted-foreground">
          {label("graphemeHint")} {label("sentenceHint")}
        </p>
      </details>
      {confirm && (
        <ClearTextDialog
          onCancel={() => setConfirm(false)}
          onClear={() => {
            setConfirm(false)
            setText("")
            dismiss()
            requestAnimationFrame(() => editor.current?.focus())
          }}
        />
      )}
      <CounterToast notice={notice} dismiss={dismiss} />
    </Card>
  )
}

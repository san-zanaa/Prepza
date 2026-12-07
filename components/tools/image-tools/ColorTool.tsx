"use client"

import { useState } from "react"
import { Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ImageCopyKey } from "@/data/image-tools/translations"
import { copyText } from "@/lib/email-generator/delivery"
import { parseHex } from "@/lib/image-tools/color"
import { columns, EmptyPreview, Field, panel, useImageCopy } from "./shared"

export function ColorTool({ picker }: { picker: boolean }) {
  const t = useImageCopy()
  const [hex, setHex] = useState(picker ? "#6658E8" : "")
  const [notice, setNotice] = useState<ImageCopyKey>()
  const result = parseHex(hex)
  const invalid = Boolean(hex.trim()) && !result

  function change(value: string) {
    setHex(value)
    setNotice(undefined)
  }

  async function copy(value: string) {
    try {
      await copyText(value)
      setNotice("copied")
    } catch {
      setNotice("copyError")
    }
  }

  return (
    <div className={columns}>
      <section className={panel}>
        {picker && (
          <Field label={t("color")}>
            <Input
              type="color"
              className="h-20 p-2"
              value={result?.hex.toLowerCase() ?? "#6658e8"}
              onChange={(event) => change(event.target.value)}
            />
          </Field>
        )}
        <Field label={t("hex")}>
          <Input
            value={hex}
            placeholder="#6658E8"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={invalid}
            aria-describedby={invalid ? "hex-error" : undefined}
            onChange={(event) => change(event.target.value)}
          />
        </Field>
        {invalid && (
          <p id="hex-error" className="text-sm text-destructive">
            {t("hexError")}
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={() => change(picker ? "#6658E8" : "")}
        >
          {t("reset")}
        </Button>
      </section>
      <section className={panel}>
        <h2 className="font-semibold">{t("colorPreview")}</h2>
        {result ? (
          <>
            <div
              aria-hidden
              className="h-28 rounded-lg border border-border"
              style={{ backgroundColor: result.hex }}
            />
            {!picker && (
              <dl className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["red", result.red],
                    ["green", result.green],
                    ["blueChannel", result.blue],
                  ] as const
                ).map(([key, value]) => (
                  <div key={key} className="rounded-lg bg-muted p-2 text-sm">
                    <dt className="text-muted-foreground">{t(key)}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <dl className="space-y-2">
              {[
                ["HEX", result.hex],
                ["RGB", result.rgb],
                ...(picker ? [["HSL", result.hsl]] : []),
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-2"
                >
                  <div>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="font-mono text-sm">{value}</dd>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => copy(value)}
                    aria-label={`${t("copy")} ${label}`}
                  >
                    <Copy aria-hidden />
                    {t("copy")}
                  </Button>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <EmptyPreview label={t("hexError")} />
        )}
        {notice && (
          <p role="status" className="text-sm">
            {t(notice)}
          </p>
        )}
      </section>
    </div>
  )
}

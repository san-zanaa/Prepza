"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { Download } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ExportState } from "@/hooks/usePhotoEditor"
import type { CropRect } from "@/lib/crop"
import {
  buildExportFilename,
  checkerboardStyle,
  composeCrop,
  formatBytes,
  photoPresets,
  type BackgroundFill,
  type ExportFormat,
  type ExportSize,
  type PhotoPresetId,
} from "@/lib/photo-maker"
import { cn } from "@/lib/utils"
import type { LocalizedText } from "@/types"

type ExportPanelProps = {
  presetId: PhotoPresetId
  customWidth: string
  customHeight: string
  format: ExportFormat
  background: BackgroundFill
  size: ExportSize | null
  source: HTMLCanvasElement
  crop: CropRect
  exportState: ExportState
  busy: boolean
  onPresetChange: (id: PhotoPresetId) => void
  onCustomWidthChange: (value: string) => void
  onCustomHeightChange: (value: string) => void
  onFormatChange: (format: ExportFormat) => void
  onDownload: () => void
}

const FORMAT_OPTIONS: { id: ExportFormat; label: LocalizedText }[] = [
  { id: "image/jpeg", label: { en: "JPEG", bn: "JPEG" } },
  { id: "image/png", label: { en: "PNG", bn: "PNG" } },
]

function ResultPreview({
  source,
  crop,
  background,
  size,
  format,
}: Pick<
  ExportPanelProps,
  "source" | "crop" | "background" | "size" | "format"
>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !size) return
    const composed = composeCrop({ source, crop, background, size, format })
    canvas.width = size.width
    canvas.height = size.height
    const context = canvas.getContext("2d")
    if (!context) return
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(composed, 0, 0)
  }, [source, crop, background, size, format])

  if (!size) return null

  return (
    <div
      className="w-28 shrink-0 overflow-hidden rounded-lg border border-border"
      style={checkerboardStyle}
    >
      <canvas ref={canvasRef} className="block h-auto w-full" />
    </div>
  )
}

function ResultRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border py-2 last:border-b-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-right text-sm font-medium">{children}</dd>
    </div>
  )
}

export function ExportPanel({
  presetId,
  customWidth,
  customHeight,
  format,
  background,
  size,
  source,
  crop,
  exportState,
  busy,
  onPresetChange,
  onCustomWidthChange,
  onCustomHeightChange,
  onFormatChange,
  onDownload,
}: ExportPanelProps) {
  const { t, language } = useTranslations()
  const result = exportState.result
  const jpegLocked = background === "transparent"
  const disabled = busy || !size || exportState.active

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2.5" disabled={busy}>
        <legend className="mb-2 text-sm font-medium">
          {t("photoMaker.presetTitle")}
        </legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {photoPresets.map((preset) => {
            const selected = preset.id === presetId
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onPresetChange(preset.id)}
                className={cn(
                  "flex flex-col gap-0.5 rounded-lg border px-3 py-2.5 text-left transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-primary",
                  selected
                    ? "border-primary bg-accent"
                    : "border-border bg-background hover:border-primary/40"
                )}
              >
                <span className="text-sm font-medium">
                  {preset.label[language]}
                </span>
                <span className="text-xs text-muted">
                  {preset.hint[language]}
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      {presetId === "custom" && (
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t("photoMaker.customWidth")}
            <Input
              type="number"
              inputMode="numeric"
              min={16}
              max={4000}
              value={customWidth}
              disabled={busy}
              aria-invalid={size === null}
              onChange={(event) => onCustomWidthChange(event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t("photoMaker.customHeight")}
            <Input
              type="number"
              inputMode="numeric"
              min={16}
              max={4000}
              value={customHeight}
              disabled={busy}
              aria-invalid={size === null}
              onChange={(event) => onCustomHeightChange(event.target.value)}
            />
          </label>
          {size === null && (
            <p role="alert" className="col-span-2 text-sm text-destructive">
              {t("photoMaker.error.customSize")}
            </p>
          )}
        </div>
      )}

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2 text-sm font-medium">
          {t("photoMaker.formatTitle")}
        </legend>
        <div className="flex flex-wrap gap-2">
          {FORMAT_OPTIONS.map((option) => {
            const locked = jpegLocked && option.id === "image/jpeg"
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={option.id === format}
                disabled={busy || locked}
                onClick={() => onFormatChange(option.id)}
                className={cn(
                  "rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50",
                  option.id === format
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border bg-background hover:border-primary/40"
                )}
              >
                {option.label[language]}
              </button>
            )
          })}
        </div>
        {jpegLocked && (
          <p className="text-xs text-muted">{t("photoMaker.formatLocked")}</p>
        )}
        {!jpegLocked && format === "image/png" && size?.maxBytes !== null && (
          <p className="text-xs text-muted">{t("photoMaker.pngNote")}</p>
        )}
      </fieldset>

      <div className="flex flex-wrap items-start gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted">
            {t("photoMaker.previewLabel")}
          </span>
          <ResultPreview
            source={source}
            crop={crop}
            background={background}
            size={size}
            format={format}
          />
        </div>
        <div className="flex min-w-[14rem] flex-1 flex-col gap-2">
          <Button
            type="button"
            onClick={onDownload}
            disabled={disabled}
            className="h-9 gap-2 px-4"
          >
            <Download className="size-4" aria-hidden />
            {exportState.active
              ? t("photoMaker.downloading")
              : t("photoMaker.download")}
          </Button>
          <p className="text-xs text-muted">{t("photoMaker.sizeNote")}</p>
        </div>
      </div>

      {result ? (
        <div>
          <dl>
            <ResultRow label={t("photoMaker.outputSize")}>
              {result.width} × {result.height} px
            </ResultRow>
            <ResultRow label={t("photoMaker.actualSize")}>
              {formatBytes(result.bytes)}
            </ResultRow>
            <ResultRow label={t("photoMaker.targetSize")}>
              {result.targetBytes === null
                ? t("photoMaker.noTarget")
                : formatBytes(result.targetBytes)}
            </ResultRow>
            {result.quality !== null && (
              <ResultRow label={t("photoMaker.jpegQuality")}>
                {Math.round(result.quality * 100)}%
              </ResultRow>
            )}
          </dl>
          {result.targetBytes !== null && (
            <p
              role="status"
              className={cn(
                "mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium",
                result.meetsTarget
                  ? "bg-success/15 text-success"
                  : "bg-destructive/10 text-destructive"
              )}
            >
              {result.meetsTarget
                ? t("photoMaker.meetsTarget")
                : t("photoMaker.aboveTarget")}
            </p>
          )}
          {result.targetBytes !== null && !result.meetsTarget && (
            <p className="mt-2 text-xs text-muted">
              {format === "image/png"
                ? t("photoMaker.pngNote")
                : t("photoMaker.jpegNote")}
            </p>
          )}
          <p className="mt-3 break-all text-xs text-muted">
            {buildExportFilename(
              presetId,
              { width: result.width, height: result.height },
              result.format
            )}
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted">{t("photoMaker.notExported")}</p>
      )}
    </div>
  )
}

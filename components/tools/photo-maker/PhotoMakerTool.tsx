"use client"

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Camera,
  Crop,
  RefreshCcw,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Trash2,
  Wand2,
} from "lucide-react"

import { BackgroundPicker } from "./BackgroundPicker"
import { ExportPanel } from "./ExportPanel"
import { PhotoDropzone } from "./PhotoDropzone"
import { PhotoStage } from "./PhotoStage"
import { SignaturePad } from "./SignaturePad"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import { usePhotoEditor } from "@/hooks/usePhotoEditor"
import {
  buildExportFilename,
  downloadBlob,
  formatBytes,
  formatDimensions,
  photoPresets,
  resolveExportSize,
  type ExportFormat,
  type PhotoPresetId,
} from "@/lib/photo-maker"

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border py-2 last:border-b-0">
      <dt className="shrink-0 text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-right text-sm font-medium">
        {children}
      </dd>
    </div>
  )
}

export function PhotoMakerTool() {
  const { t, language } = useTranslations()
  const tool = getTool("photo-maker")

  const {
    source,
    crop,
    aspect,
    background,
    file,
    loading,
    error,
    removal,
    exportState,
    loadFile,
    rotate,
    removeBackground,
    resetImage,
    resetCrop,
    updateCrop,
    applyAspect,
    setBackground,
    exportImage,
    clearImage,
    clearExportResult,
  } = usePhotoEditor()

  const [presetId, setPresetId] = useState<PhotoPresetId>("job")
  const [customWidth, setCustomWidth] = useState("300")
  const [customHeight, setCustomHeight] = useState("80")
  const [format, setFormat] = useState<ExportFormat>("image/jpeg")

  const size = useMemo(
    () =>
      resolveExportSize(presetId, { width: customWidth, height: customHeight }),
    [presetId, customWidth, customHeight]
  )
  const aspectRatio = size ? size.width / size.height : null

  // Keep the crop rectangle shaped like the selected preset so the export is
  // never stretched out of proportion.
  useEffect(() => {
    applyAspect(aspectRatio)
  }, [applyAspect, aspectRatio])

  // JPEG has no alpha channel, so a transparent fill always exports as PNG.
  const activeFormat: ExportFormat =
    background === "transparent" ? "image/png" : format

  const busy = loading || removal.active || exportState.active
  const isSignature = presetId === "signature"

  function choosePreset(next: PhotoPresetId) {
    if (next === presetId) return
    const nextSize = resolveExportSize(next, { width: customWidth, height: customHeight })
    applyAspect(nextSize ? nextSize.width / nextSize.height : null)
    resetCrop()
    clearExportResult()
    setPresetId(next)
  }

  const handleDownload = useCallback(async () => {
    if (!size) return
    const result = await exportImage(size, activeFormat)
    if (!result || (isSignature && result.meetsTarget === false)) return
    downloadBlob(
      result.blob,
      buildExportFilename(
        presetId,
        { width: result.width, height: result.height },
        result.format
      )
    )
  }, [size, presetId, exportImage, activeFormat, isSignature])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href="/tools"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-primary"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("common.backToDashboard")}
        </Link>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground"
            >
              <Camera className="size-5" />
            </span>
            <h1 className="text-2xl font-semibold tracking-tight">
              {tool.name[language]}
            </h1>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {tool.description[language]}
          </p>
          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            {t("photoMaker.privacyNote")}
          </p>
        </div>
      </div>

      <fieldset disabled={busy} className="rounded-xl border border-border bg-surface px-4 pb-4 pt-6 sm:px-5">
        <legend className="legend-inside text-sm font-semibold">{t("photoMaker.presetTitle")}</legend>
        <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
          {photoPresets.map((preset) => (
            <label key={preset.id} className="relative min-w-0">
              <input
                type="radio"
                name="photo-preset"
                className="peer sr-only"
                checked={presetId === preset.id}
                onChange={() => choosePreset(preset.id)}
              />
              <span className="flex h-full cursor-pointer flex-col gap-1 rounded-lg border border-border bg-background px-3 py-2.5 peer-checked:border-primary peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-primary peer-disabled:cursor-default">
                <span className="text-sm font-medium">{preset.label[language]}</span>
                <span className="text-xs text-muted-foreground">{preset.hint[language]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm leading-relaxed text-destructive"
        >
          {t(error)}
        </p>
      )}

      {!source || !crop ? (
        <Card>
          <CardHeader>
            <CardTitle>{t(isSignature ? "photoMaker.signature.title" : "photoMaker.uploadTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            {isSignature && loading && (
              <p role="status" className="mb-3 text-sm text-muted-foreground">
                {t("photoMaker.loading")}
              </p>
            )}
            {loading && !isSignature ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {t("photoMaker.loading")}
              </p>
            ) : (
              <div className={isSignature ? "grid gap-6 lg:grid-cols-2" : undefined}>
                <div className="flex min-w-0 flex-col gap-3">
                  {isSignature && <p className="text-sm text-muted-foreground">{t("photoMaker.signature.uploadHint")}</p>}
                  <PhotoDropzone onSelect={loadFile} disabled={busy} />
                </div>
                {isSignature && <SignaturePad onSelect={loadFile} disabled={busy} />}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <section
            aria-labelledby="photo-stage-heading"
            className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="photo-stage-heading" className="text-base font-semibold">
                {t("photoMaker.editTitle")}
              </h2>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => rotate(-1)}
                >
                  <RotateCcw aria-hidden />
                  {t("photoMaker.rotateLeft")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => rotate(1)}
                >
                  <RotateCw aria-hidden />
                  {t("photoMaker.rotateRight")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={removeBackground}
                >
                  <Wand2 aria-hidden />
                  {removal.active
                    ? t("photoMaker.removingBackground")
                    : t("photoMaker.removeBackground")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={resetCrop}
                >
                  <Crop aria-hidden />
                  {t("photoMaker.resetCrop")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={resetImage}
                >
                  <RefreshCcw aria-hidden />
                  {t("photoMaker.resetImage")}
                </Button>
              </div>
            </div>

            {removal.active && (
              <div role="status" className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                  <span>{t("photoMaker.removingBackground")}</span>
                  {removal.progress !== null && (
                    <span>{Math.round(removal.progress * 100)}%</span>
                  )}
                </div>
                {removal.progress !== null && (
                  <div
                    className="h-1.5 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(removal.progress * 100)}
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-300"
                      style={{ width: `${Math.round(removal.progress * 100)}%` }}
                    />
                  </div>
                )}
                <p className="text-xs text-muted-foreground">{t("photoMaker.removingModel")}</p>
              </div>
            )}

            <PhotoStage
              source={source}
              crop={crop}
              aspect={aspect}
              busy={busy}
              onCropChange={updateCrop}
            />

            <p className="text-xs text-muted-foreground">{t("photoMaker.cropHint")}</p>

            <div className="flex flex-col gap-2.5 border-t border-border pt-4">
              <h3 className="text-sm font-medium">{t("photoMaker.backgroundTitle")}</h3>
              <BackgroundPicker
                value={background}
                disabled={busy}
                onChange={setBackground}
              />
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{t("photoMaker.sourceInfo")}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <PhotoDropzone onSelect={loadFile} disabled={busy} />

                <dl>
                  <InfoRow label={t("photoMaker.fileName")}>
                    {file?.name ?? "—"}
                  </InfoRow>
                  <InfoRow label={t("photoMaker.fileSize")}>
                    {file ? formatBytes(file.bytes) : "—"}
                  </InfoRow>
                  <InfoRow label={t("photoMaker.dimensions")}>
                    {formatDimensions(source)}
                  </InfoRow>
                </dl>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="w-fit"
                  disabled={busy}
                  onClick={clearImage}
                >
                  <Trash2 aria-hidden />
                  {t("photoMaker.clear")}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("photoMaker.exportTitle")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ExportPanel
                  presetId={presetId}
                  customWidth={customWidth}
                  customHeight={customHeight}
                  format={activeFormat}
                  background={background}
                  size={size}
                  source={source}
                  crop={crop}
                  exportState={exportState}
                  busy={busy}
                  onCustomWidthChange={(value) => {
                    clearExportResult()
                    setCustomWidth(value)
                  }}
                  onCustomHeightChange={(value) => {
                    clearExportResult()
                    setCustomHeight(value)
                  }}
                  onFormatChange={(value) => {
                    clearExportResult()
                    setFormat(value)
                  }}
                  onDownload={handleDownload}
                />
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { ImageCopyKey } from "@/data/image-tools/translations"
import { downloadBlob, formatBytes } from "@/lib/photo-maker"
import {
  assertSize,
  deriveImage,
  formats,
  imageError,
  maxBatch,
  resizeDimensions,
  type ImageResult,
  type ImageSource,
} from "@/lib/image-tools/image"
import type { PdfSettings } from "@/lib/image-tools/pdf"
import {
  BusyLabel,
  columns,
  Dimensions,
  DownloadButton,
  EmptyPreview,
  Field,
  FileLabel,
  LocalPreview,
  panel,
  Select,
  UploadArea,
  useImageCopy,
  useUploads,
} from "./shared"

type BatchItem = { image: ImageResult } | { error: ImageCopyKey }
type Output = {
  source: ImageSource[]
  items: Record<string, BatchItem>
  pdf?: Blob
}

export function BatchImageTool({ pdf }: { pdf: boolean }) {
  const t = useImageCopy()
  const uploads = useUploads(formats, true)
  const { images } = uploads
  const [work, setWork] = useState<"process" | "zip">()
  const [error, setError] = useState<ImageCopyKey>()
  const [output, setOutput] = useState<Output>()
  const [dimensions, setDimensions] = useState({
    width: "800",
    height: "600",
    locked: true,
    axis: "width" as "width" | "height",
  })
  const [settings, setSettings] = useState<PdfSettings>({
    size: "a4",
    orientation: "portrait",
    fit: "fit",
  })
  const current = output?.source === images ? output : undefined
  const items = current?.items ?? {}
  const successes = Object.values(items).flatMap((item) =>
    "image" in item ? [item.image] : []
  )
  const busy = Boolean(work) || uploads.loading

  function clearResult() {
    setError(undefined)
    setOutput(undefined)
  }

  function updateImages(next: ImageSource[]) {
    uploads.replaceImages(next)
    clearResult()
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...images]
    const destination = index + direction
    if (destination < 0 || destination >= next.length) return
    ;[next[index], next[destination]] = [next[destination], next[index]]
    updateImages(next)
  }

  function changeSetting<K extends keyof PdfSettings>(
    key: K,
    value: PdfSettings[K]
  ) {
    clearResult()
    setSettings((previous) => ({ ...previous, [key]: value }))
  }

  function reset() {
    updateImages([])
    setDimensions({ width: "800", height: "600", locked: true, axis: "width" })
    setSettings({ size: "a4", orientation: "portrait", fit: "fit" })
  }

  async function process() {
    clearResult()
    setWork("process")
    try {
      if (pdf) {
        const { imagesToPdf } = await import("@/lib/image-tools/pdf")
        setOutput({
          source: images,
          items: {},
          pdf: await imagesToPdf(images, settings),
        })
      } else {
        const width = Number(dimensions.width)
        const height = Number(dimensions.height)
        if (dimensions.locked) {
          const value = dimensions.axis === "width" ? width : height
          assertSize({ width: value, height: 1 })
        } else assertSize({ width, height })
        const processed: Output["items"] = {}
        let bytes = 0
        for (const image of images) {
          try {
            const size = resizeDimensions(
              image,
              width,
              height,
              dimensions.locked,
              dimensions.axis
            )
            const result = await deriveImage(
              image,
              "resized",
              image.format,
              0.92,
              { size }
            )
            if (bytes + result.blob.size > maxBatch)
              processed[image.id] = { error: "zipLimit" }
            else {
              processed[image.id] = { image: result }
              bytes += result.blob.size
            }
          } catch (cause) {
            processed[image.id] = { error: imageError(cause) }
          }
          setOutput({ source: images, items: { ...processed } })
        }
      }
    } catch (cause) {
      setError(imageError(cause))
    } finally {
      setWork(undefined)
    }
  }

  async function zip() {
    setError(undefined)
    setWork("zip")
    try {
      const { zipImages } = await import("@/lib/image-tools/zip")
      downloadBlob(await zipImages(successes), "prepza-resized-images.zip")
    } catch (cause) {
      setError(imageError(cause))
    } finally {
      setWork(undefined)
    }
  }

  return (
    <div className={columns}>
      <section className={panel}>
        <UploadArea
          uploads={uploads}
          allowed={formats}
          multiple
          disabled={Boolean(work)}
        />
        <fieldset className="space-y-4" disabled={busy}>
          {pdf ? (
            <>
              <Field label={t("pageSize")}>
                <Select
                  value={settings.size}
                  onChange={(event) =>
                    changeSetting(
                      "size",
                      event.target.value as PdfSettings["size"]
                    )
                  }
                >
                  <option value="a4">A4</option>
                  <option value="letter">Letter</option>
                  <option value="image">{t("imageSize")}</option>
                </Select>
              </Field>
              {settings.size === "image" ? (
                <p className="text-sm text-muted-foreground">
                  {t("imagePageHelp")}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label={t("orientation")}>
                    <Select
                      value={settings.orientation}
                      onChange={(event) =>
                        changeSetting(
                          "orientation",
                          event.target.value as PdfSettings["orientation"]
                        )
                      }
                    >
                      <option value="portrait">{t("portrait")}</option>
                      <option value="landscape">{t("landscape")}</option>
                    </Select>
                  </Field>
                  <Field label={t("placement")}>
                    <Select
                      value={settings.fit}
                      onChange={(event) =>
                        changeSetting(
                          "fit",
                          event.target.value as PdfSettings["fit"]
                        )
                      }
                    >
                      <option value="fit">{t("fit")}</option>
                      <option value="fill">{t("fill")}</option>
                    </Select>
                  </Field>
                </div>
              )}
            </>
          ) : (
            <Dimensions
              {...dimensions}
              change={(axis, value) => {
                clearResult()
                setDimensions((previous) => ({
                  ...previous,
                  [axis]: value,
                  axis,
                }))
              }}
              toggle={(locked) => {
                clearResult()
                setDimensions((previous) => ({ ...previous, locked }))
              }}
            />
          )}
          {!pdf && dimensions.locked && (
            <p className="text-sm text-muted-foreground">
              {t(dimensions.axis === "width" ? "batchWidth" : "batchHeight")}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="lg"
              disabled={busy || !images.length}
              onClick={process}
            >
              {work === "process" ? (
                <BusyLabel label={t("working")} />
              ) : (
                t(pdf ? "createPdf" : "resizeAll")
              )}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              disabled={busy}
              onClick={reset}
            >
              {t("reset")}
            </Button>
          </div>
        </fieldset>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
        {current?.pdf && (
          <div className="space-y-2">
            <p role="status" className="text-sm">
              {t("ready")} {t("pages")} · {images.length} ·{" "}
              {formatBytes(current.pdf.size)}
            </p>
            <DownloadButton
              blob={current.pdf}
              name="prepza-images.pdf"
              label={`${t("download")} PDF`}
            />
          </div>
        )}
        {!!successes.length && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            size="lg"
            onClick={zip}
          >
            {work === "zip" ? <BusyLabel label={t("working")} /> : t("zip")}
          </Button>
        )}
      </section>
      <section className={panel}>
        <h2 className="font-semibold">{t("images")}</h2>
        {images.length === 0 ? (
          <EmptyPreview label={t("emptyDetails")} />
        ) : (
          <ol className="space-y-2">
            {images.map((image, index) => {
              const item = items[image.id]
              return (
                <li
                  key={image.id}
                  className="space-y-2 rounded-lg border border-border p-2.5"
                >
                  <div className="flex items-center gap-2">
                    <LocalPreview
                      blob={image.file}
                      width={image.width}
                      height={image.height}
                      alt=""
                      thumbnail
                    />
                    <FileLabel image={image} />
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {pdf && (
                      <>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          disabled={busy || index === 0}
                          aria-label={`${t("up")} · ${image.file.name}`}
                          onClick={() => move(index, -1)}
                        >
                          <ArrowUp aria-hidden />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          disabled={busy || index === images.length - 1}
                          aria-label={`${t("down")} · ${image.file.name}`}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown aria-hidden />
                        </Button>
                      </>
                    )}
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={busy}
                      aria-label={`${t("remove")} · ${image.file.name}`}
                      onClick={() =>
                        updateImages(
                          images.filter((entry) => entry.id !== image.id)
                        )
                      }
                    >
                      <X aria-hidden />
                    </Button>
                    {!pdf && (
                      <div
                        className="flex flex-wrap items-center gap-2 text-sm"
                        role="status"
                      >
                        {item && "image" in item ? (
                          <>
                            <span>
                              {item.image.width} × {item.image.height} px ·{" "}
                              {formatBytes(item.image.blob.size)}
                            </span>
                            <DownloadButton
                              blob={item.image.blob}
                              name={item.image.name}
                            />
                          </>
                        ) : item && "error" in item ? (
                          <span className="text-destructive">
                            {t(item.error)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">
                            {t("pending")}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </section>
    </div>
  )
}

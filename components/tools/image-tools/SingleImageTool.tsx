"use client"

import { useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ImageToolId } from "@/data/image-tools/catalog"
import type { ImageCopyKey } from "@/data/image-tools/translations"
import { fitFrame, type CropRect } from "@/lib/crop"
import { copyText } from "@/lib/email-generator/delivery"
import { formatBytes, downloadBlob } from "@/lib/photo-maker"
import {
  aspectLabel,
  assertSize,
  deriveImage,
  formatNames,
  formats,
  imageError,
  ImageToolError,
  millimetersToPixels,
  passportDpi,
  resizeDimensions,
  withJpegDensity,
  type ImageFormat,
  type ImageResult,
  type ImageSource,
  type RenderOptions,
} from "@/lib/image-tools/image"
import { CropEditor } from "./CropEditor"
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
  Toggle,
  UploadArea,
  useImageCopy,
  useUploads,
} from "./shared"

export type SingleId = Exclude<
  ImageToolId,
  "image-to-pdf" | "bulk-image-resizer" | "color-picker" | "hex-to-rgb"
>
const cropRatios = {
  free: null,
  "1:1": 1,
  "4:3": 4 / 3,
  "16:9": 16 / 9,
  "3:2": 3 / 2,
  "9:16": 9 / 16,
} as const
const photoSizes = {
  "35 × 45 mm": [35, 45],
  "2 × 2 in": [50.8, 50.8],
  "45 × 35 mm": [45, 35],
} as const
type PhotoPreset = keyof typeof photoSizes | "custom"

function getInputFormats(id: SingleId): readonly ImageFormat[] {
  if (id === "jpg-to-png") return ["image/jpeg"]
  if (id === "png-to-jpg") return ["image/png"]
  return formats
}

function getOutputFormats(
  id: SingleId,
  image: ImageSource
): readonly ImageFormat[] {
  switch (id) {
    case "image-compressor":
      return formats
    case "image-kb-controller":
      return ["image/jpeg", "image/webp"]
    case "image-background-color-changer":
      return ["image/png", "image/jpeg"]
    case "webp-converter":
      return image.format === "image/webp"
        ? ["image/jpeg", "image/png"]
        : ["image/webp"]
    case "png-to-jpg":
    case "passport-photo-maker":
      return ["image/jpeg"]
    case "image-rotator":
    case "jpg-to-png":
    case "signature-resizer":
      return ["image/png"]
    default:
      return [image.format]
  }
}

const suffixes: Record<SingleId, string> = {
  "image-resizer": "resized",
  "image-compressor": "compressed",
  "image-cropper": "cropped",
  "image-rotator": "rotated",
  "image-flipper": "flipped",
  "image-border-maker": "border",
  "image-background-color-changer": "background",
  "jpg-to-png": "converted",
  "png-to-jpg": "converted",
  "webp-converter": "converted",
  "passport-photo-maker": "passport",
  "signature-resizer": "signature",
  "image-kb-controller": "size-limit",
  "image-dimension-checker": "details",
}

function ImageDetails({ image }: { image: ImageSource }) {
  const t = useImageCopy()
  const [notice, setNotice] = useState<ImageCopyKey>()
  const entries = [
    [t("filename"), image.file.name],
    [t("dimensions"), `${image.width} × ${image.height} px`],
    [t("ratio"), aspectLabel(image)],
    [t("format"), formatNames[image.format]],
    [t("filesize"), `${formatBytes(image.file.size)} (${image.file.size} B)`],
    [t("mime"), image.format],
  ]
  const details = entries.map((entry) => entry.join(" · ")).join("\n")
  return (
    <>
      <LocalPreview
        blob={image.file}
        width={image.width}
        height={image.height}
        alt={t("original")}
      />
      <dl className="grid gap-2 text-sm">
        {entries.map(([name, value]) => (
          <div
            key={name}
            className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2 border-b border-border pb-2"
          >
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="font-medium wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      <Button
        variant="outline"
        onClick={async () => {
          try {
            await copyText(details)
            setNotice("copied")
          } catch {
            setNotice("copyError")
          }
        }}
      >
        {t("copy")}
      </Button>
      {notice && (
        <p role="status" className="text-sm">
          {t(notice)}
        </p>
      )}
    </>
  )
}

export function SingleImageTool({ id }: { id: SingleId }) {
  const t = useImageCopy()
  const allowed = getInputFormats(id)
  const uploads = useUploads(allowed)
  const image = uploads.images[0]
  const [working, setWorking] = useState(false)
  const details = id === "image-dimension-checker"

  function remove() {
    uploads.replaceImages([])
  }

  const uploadArea = (
    <>
      <UploadArea uploads={uploads} allowed={allowed} disabled={working} />
      {image && (
        <div className="flex items-center gap-3 rounded-lg border border-border p-2">
          <LocalPreview
            blob={image.file}
            width={image.width}
            height={image.height}
            alt=""
            thumbnail
          />
          <FileLabel image={image} />
          <Button
            type="button"
            variant="ghost"
            disabled={working || uploads.loading}
            onClick={remove}
          >
            {t("remove")}
          </Button>
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={
          working || uploads.loading || (!image && !uploads.errors.length)
        }
        onClick={remove}
      >
        {t("reset")}
      </Button>
    </>
  )

  return (
    <div className={columns}>
      {image && !details ? (
        <Editor
          key={image.id}
          id={id}
          image={image}
          blocked={uploads.loading}
          working={working}
          setWorking={setWorking}
          uploadArea={uploadArea}
        />
      ) : (
        <section className={panel}>{uploadArea}</section>
      )}
      {details && (
        <section className={panel}>
          <h2 className="font-semibold">{t("original")}</h2>
          {image ? (
            <ImageDetails key={image.id} image={image} />
          ) : (
            <EmptyPreview label={t("emptyDetails")} />
          )}
        </section>
      )}
      {!details && !image && (
        <section className={panel}>
          <h2 className="font-semibold">{t("output")}</h2>
          <EmptyPreview label={t("waiting")} />
        </section>
      )}
    </div>
  )
}

function Editor({
  id,
  image,
  blocked,
  working,
  setWorking,
  uploadArea,
}: {
  id: SingleId
  image: ImageSource
  blocked: boolean
  working: boolean
  setWorking: (value: boolean) => void
  uploadArea: ReactNode
}) {
  const t = useImageCopy()
  const availableFormats = getOutputFormats(id, image)
  const [format, setFormat] = useState(
    availableFormats.includes(image.format) ? image.format : availableFormats[0]
  )
  const [quality, setQuality] = useState(82)
  const signature = id === "signature-resizer"
  const [dimension, setDimension] = useState({
    width: String(signature ? 300 : image.width),
    height: String(
      signature
        ? Math.max(1, Math.round((300 * image.height) / image.width))
        : image.height
    ),
    locked: true,
    axis: "width" as "width" | "height",
  })
  const [ratio, setRatio] = useState<keyof typeof cropRatios>("free")
  const [selection, setSelection] = useState<CropRect | null>(null)
  const [angle, setAngle] = useState("90")
  const [horizontal, setHorizontal] = useState(true)
  const [vertical, setVertical] = useState(false)
  const [border, setBorder] = useState("12")
  const [color, setColor] = useState(
    id === "image-border-maker" ? "#6658e8" : "#ffffff"
  )
  const [white, setWhite] = useState(false)
  const [preset, setPreset] = useState<PhotoPreset>("35 × 45 mm")
  const [widthMm, setWidthMm] = useState("35")
  const [heightMm, setHeightMm] = useState("45")
  const [target, setTarget] = useState("100")
  const [error, setError] = useState<ImageCopyKey>()
  const [result, setResult] = useState<{
    image: ImageResult
    limit?: number
    physical?: [number, number]
  }>()
  const passport = id === "passport-photo-maker"
  const cropping = id === "image-cropper" || passport
  const limiting = id === "image-kb-controller"
  const compressing = id === "image-compressor"
  const busy = working || blocked
  const physical: [number, number] =
    preset === "custom"
      ? [Number(widthMm), Number(heightMm)]
      : [...photoSizes[preset]]
  const validPhysical = physical.every((mm) => mm >= 10 && mm <= 150)
  const passportSize = {
    width: millimetersToPixels(physical[0]),
    height: millimetersToPixels(physical[1]),
  }
  const aspect = passport
    ? validPhysical
      ? passportSize.width / passportSize.height
      : null
    : cropRatios[ratio]
  const crop = selection ?? fitFrame(image, null, aspect)
  const showBackground =
    id === "image-background-color-changer" || passport || id === "png-to-jpg"
  const showQuality =
    compressing ||
    limiting ||
    id === "png-to-jpg" ||
    (id === "webp-converter" && format !== "image/png")
  const showDimensions = id === "image-resizer" || signature
  const sizeChange = result
    ? ((image.file.size - result.image.blob.size) / image.file.size) * 100
    : 0

  function change(action: () => void) {
    setResult(undefined)
    setError(undefined)
    action()
  }

  function updateDimensions(
    axis: "width" | "height",
    value: string,
    locked = dimension.locked
  ) {
    change(() => {
      const entered = { ...dimension, [axis]: value, locked, axis }
      const resized = resizeDimensions(
        image,
        Number(entered.width),
        Number(entered.height),
        locked,
        axis
      )
      setDimension({
        ...entered,
        width:
          axis === "height" && value && locked
            ? String(resized.width)
            : entered.width,
        height:
          axis === "width" && value && locked
            ? String(resized.height)
            : entered.height,
      })
    })
  }

  async function process() {
    setWorking(true)
    setResult(undefined)
    setError(undefined)
    try {
      const options: RenderOptions = {}
      if (showDimensions) {
        const size = resizeDimensions(
          image,
          Number(dimension.width),
          Number(dimension.height),
          dimension.locked,
          dimension.axis
        )
        assertSize(size)
        options.size = size
      }
      if (cropping) options.crop = crop
      if (passport) {
        if (!validPhysical) throw new ImageToolError("mmError")
        options.size = passportSize
      }
      if (id === "image-rotator") {
        const value = Number(angle)
        if (!angle || !Number.isFinite(value) || Math.abs(value) > 360)
          throw new ImageToolError("angleError")
        options.angle = value
      }
      if (id === "image-flipper")
        Object.assign(options, { horizontal, vertical })
      if (id === "image-border-maker") {
        const value = Number(border)
        if (!border || !Number.isInteger(value) || value < 0 || value > 1000)
          throw new ImageToolError("borderError")
        Object.assign(options, { border: value, borderColor: color })
      }
      if (showBackground) options.background = color
      if (signature && white) options.background = "#ffffff"
      const kb = Number(target)
      if (limiting && (!Number.isFinite(kb) || kb < 1 || kb > 20480))
        throw new ImageToolError("targetError")
      const limit = limiting ? Math.floor(kb * 1024) : undefined
      const output = await deriveImage(
        image,
        suffixes[id],
        format,
        quality / 100,
        options,
        limit
      )
      setResult({
        image: passport
          ? { ...output, blob: await withJpegDensity(output.blob, passportDpi) }
          : output,
        limit,
        physical: passport ? physical : undefined,
      })
    } catch (cause) {
      setError(imageError(cause))
    } finally {
      setWorking(false)
    }
  }

  async function printSheet() {
    if (!result?.physical) return
    setWorking(true)
    setError(undefined)
    try {
      const { passportSheet } = await import("@/lib/image-tools/pdf")
      const pdf = await passportSheet(result.image.blob, ...result.physical)
      downloadBlob(pdf, "prepza-passport-a4.pdf")
    } catch (cause) {
      setError(imageError(cause))
    } finally {
      setWorking(false)
    }
  }

  return (
    <>
      <section className={panel}>
        {uploadArea}
        <fieldset disabled={busy} className="space-y-4">
          {showDimensions && (
            <Dimensions
              {...dimension}
              change={updateDimensions}
              toggle={(locked) =>
                updateDimensions(
                  dimension.axis,
                  dimension[dimension.axis],
                  locked
                )
              }
            />
          )}
          {signature && (
            <Toggle
              label={t("whiteBackground")}
              checked={white}
              change={(value) => change(() => setWhite(value))}
            />
          )}
          {id === "image-cropper" && (
            <Field label={t("ratio")}>
              <Select
                value={ratio}
                onChange={(event) =>
                  change(() => {
                    setRatio(event.target.value as typeof ratio)
                    setSelection(null)
                  })
                }
              >
                {Object.keys(cropRatios).map((value) => (
                  <option key={value} value={value}>
                    {value === "free" ? t("free") : value}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          {passport && (
            <>
              <Field label={t("preset")}>
                <Select
                  value={preset}
                  onChange={(event) =>
                    change(() => {
                      setPreset(event.target.value as PhotoPreset)
                      setSelection(null)
                    })
                  }
                >
                  {Object.keys(photoSizes).map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                  <option value="custom">{t("custom")}</option>
                </Select>
              </Field>
              {preset === "custom" && (
                <div className="grid grid-cols-2 gap-3">
                  <Field label={t("widthMm")}>
                    <Input
                      type="number"
                      min={10}
                      max={150}
                      step="any"
                      value={widthMm}
                      onChange={(event) =>
                        change(() => {
                          setWidthMm(event.target.value)
                          setSelection(null)
                        })
                      }
                    />
                  </Field>
                  <Field label={t("heightMm")}>
                    <Input
                      type="number"
                      min={10}
                      max={150}
                      step="any"
                      value={heightMm}
                      onChange={(event) =>
                        change(() => {
                          setHeightMm(event.target.value)
                          setSelection(null)
                        })
                      }
                    />
                  </Field>
                </div>
              )}
              {validPhysical && (
                <p className="text-sm font-medium">
                  {physical.join(" × ")} mm · {passportSize.width} ×{" "}
                  {passportSize.height} px
                </p>
              )}
              <p className="text-sm text-muted-foreground">
                {t("passportHelp")}
              </p>
            </>
          )}
          {cropping && (
            <CropEditor
              image={image}
              crop={crop}
              aspect={aspect}
              busy={busy}
              change={(value) => change(() => setSelection(value))}
            />
          )}
          {id === "image-rotator" && (
            <>
              <div className="flex flex-wrap gap-2">
                {[90, 180, 270].map((value) => (
                  <Button
                    key={value}
                    type="button"
                    variant="outline"
                    aria-pressed={Number(angle) === value}
                    onClick={() => change(() => setAngle(String(value)))}
                  >
                    {value}°
                  </Button>
                ))}
              </div>
              <Field label={t("angle")}>
                <Input
                  type="number"
                  min={-360}
                  max={360}
                  step="any"
                  value={angle}
                  onChange={(event) =>
                    change(() => setAngle(event.target.value))
                  }
                />
              </Field>
            </>
          )}
          {id === "image-flipper" && (
            <>
              <Toggle
                label={t("horizontal")}
                checked={horizontal}
                change={(value) => change(() => setHorizontal(value))}
              />
              <Toggle
                label={t("vertical")}
                checked={vertical}
                change={(value) => change(() => setVertical(value))}
              />
            </>
          )}
          {id === "image-border-maker" && (
            <Field label={t("thickness")}>
              <Input
                type="number"
                min={0}
                max={1000}
                value={border}
                onChange={(event) =>
                  change(() => setBorder(event.target.value))
                }
              />
            </Field>
          )}
          {(showBackground || id === "image-border-maker") && (
            <div className="space-y-2">
              <Field label={t(showBackground ? "background" : "borderColor")}>
                <Input
                  type="color"
                  value={color}
                  onChange={(event) =>
                    change(() => setColor(event.target.value))
                  }
                  className="w-20 p-1.5"
                />
              </Field>
              {showBackground && (
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["white", "#ffffff"],
                      ["blue", "#b4defa"],
                      ["black", "#000000"],
                    ] as const
                  ).map(([key, value]) => (
                    <Button
                      type="button"
                      key={key}
                      size="sm"
                      variant="outline"
                      aria-pressed={color === value}
                      onClick={() => change(() => setColor(value))}
                    >
                      {t(key)}
                    </Button>
                  ))}
                </div>
              )}
              {showBackground && (
                <p className="text-sm text-muted-foreground">
                  {t("backgroundHelp")}
                </p>
              )}
            </div>
          )}
          {(availableFormats.length > 1 ||
            id === "webp-converter" ||
            id === "jpg-to-png" ||
            id === "png-to-jpg") && (
            <Field label={t("outputFormat")}>
              <Select
                value={format}
                onChange={(event) =>
                  change(() => setFormat(event.target.value as ImageFormat))
                }
              >
                {availableFormats.map((value) => (
                  <option key={value} value={value}>
                    {formatNames[value]}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          {showQuality && format !== "image/png" && (
            <Field
              label={`${t(limiting ? "qualityLimit" : "quality")} · ${quality}%`}
            >
              <Input
                type="range"
                min={1}
                max={100}
                value={quality}
                onChange={(event) =>
                  change(() => setQuality(Number(event.target.value)))
                }
                className="h-7 accent-primary"
              />
            </Field>
          )}
          {compressing && format === "image/png" && (
            <p className="text-sm text-muted-foreground">{t("pngQuality")}</p>
          )}
          {limiting && (
            <>
              <Field label={t("target")}>
                <Input
                  type="number"
                  min={1}
                  max={20480}
                  step="any"
                  value={target}
                  onChange={(event) =>
                    change(() => setTarget(event.target.value))
                  }
                />
              </Field>
              <div className="flex flex-wrap gap-2">
                {[20, 50, 100, 200, 500].map((value) => (
                  <Button
                    type="button"
                    key={value}
                    variant="outline"
                    size="sm"
                    aria-pressed={target === String(value)}
                    onClick={() => change(() => setTarget(String(value)))}
                  >
                    {value} KB
                  </Button>
                ))}
              </div>
            </>
          )}
          <Button type="button" size="lg" disabled={busy} onClick={process}>
            {working ? <BusyLabel label={t("working")} /> : t("process")}
          </Button>
        </fieldset>
      </section>
      <section className={panel} aria-busy={working}>
        {!cropping && !result && (
          <>
            <h2 className="font-semibold">{t("original")}</h2>
            <LocalPreview
              blob={image.file}
              width={image.width}
              height={image.height}
              alt={t("original")}
            />
          </>
        )}
        <h2 className="font-semibold">{t("output")}</h2>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
        {result ? (
          <>
            <LocalPreview
              blob={result.image.blob}
              width={result.image.width}
              height={result.image.height}
              alt={t("output")}
            />
            <p className="text-sm font-medium">
              {result.image.width} × {result.image.height} px ·{" "}
              {formatNames[result.image.format]} ·{" "}
              {formatBytes(result.image.blob.size)}
            </p>
            {compressing && (
              <p className="text-sm">
                {t(sizeChange >= 0 ? "saved" : "larger")} ·{" "}
                {Math.abs(sizeChange).toFixed(1)}%
              </p>
            )}
            {result.limit !== undefined && (
              <p role="status" className="text-sm">
                {t(
                  result.image.blob.size <= result.limit
                    ? "targetMet"
                    : "targetMiss"
                )}
              </p>
            )}
            {result.limit === undefined && (
              <p role="status" className="text-sm text-muted-foreground">
                {t("ready")}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <DownloadButton
                blob={result.image.blob}
                name={result.image.name}
              />
              {passport && (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={busy}
                  onClick={printSheet}
                >
                  {t("printSheet")}
                </Button>
              )}
            </div>
          </>
        ) : (
          <EmptyPreview label={working ? t("working") : t("waiting")} />
        )}
      </section>
    </>
  )
}

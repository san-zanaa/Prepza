import {
  createCanvas,
  get2dContext,
  canvasToBlob,
  fitWithin,
  type Size,
} from "@/lib/image-processing"
import type { CropRect } from "@/lib/crop"
import type { ImageCopyKey } from "@/data/image-tools/translations"

export const formats = ["image/jpeg", "image/png", "image/webp"] as const
export type ImageFormat = (typeof formats)[number]
export const formatNames: Record<ImageFormat, string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
}
export const maxSide = 8192
export const maxPixels = 24_000_000
export const maxFile = 20 * 1024 ** 2
export const maxBatch = 80 * 1024 ** 2
export const maxFiles = 20

export class ImageToolError extends Error {
  constructor(public key: ImageCopyKey) {
    super(key)
  }
}

export type ImageSource = Size & { file: File; format: ImageFormat; id: string }
export type ImageResult = Size & {
  blob: Blob
  format: ImageFormat
  name: string
}

export function imageError(error: unknown): ImageCopyKey {
  return error instanceof ImageToolError ? error.key : "processingError"
}

export async function withImage<T>(
  file: Blob,
  action: (image: HTMLImageElement) => T | Promise<T>
): Promise<T> {
  const url = URL.createObjectURL(file)
  const image = new Image()
  try {
    image.src = url
    try {
      await image.decode()
    } catch {
      throw new ImageToolError("decodeError")
    }
    return await action(image)
  } finally {
    image.removeAttribute("src")
    URL.revokeObjectURL(url)
  }
}

function detectFormat(bytes: Uint8Array): ImageFormat | undefined {
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
    return "image/jpeg"
  if (
    [137, 80, 78, 71, 13, 10, 26, 10].every(
      (byte, index) => byte === bytes[index]
    )
  )
    return "image/png"
  if (
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  )
    return "image/webp"
}

export async function inspectImage(
  file: File,
  allowed: readonly ImageFormat[]
): Promise<ImageSource> {
  if (file.size === 0 || file.size > maxFile)
    throw new ImageToolError("fileError")
  const format = detectFormat(
    new Uint8Array(await file.slice(0, 12).arrayBuffer())
  )
  if (!format || !allowed.includes(format))
    throw new ImageToolError("typeError")
  return withImage(file, (image) => {
    const width = image.naturalWidth
    const height = image.naturalHeight
    assertSize({ width, height })
    return {
      id: Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
      file,
      format,
      width,
      height,
    }
  })
}

export function assertSize({ width, height }: Size) {
  if (
    ![width, height].every(
      (value) => Number.isInteger(value) && value > 0 && value <= maxSide
    ) ||
    width * height > maxPixels
  ) {
    throw new ImageToolError("sizeError")
  }
}

export function resizeDimensions(
  image: Size,
  width: number,
  height: number,
  locked: boolean,
  axis: "width" | "height"
): Size {
  if (!locked) return { width, height }
  return axis === "width"
    ? {
        width,
        height: Math.max(1, Math.round((width * image.height) / image.width)),
      }
    : {
        width: Math.max(1, Math.round((height * image.width) / image.height)),
        height,
      }
}

export const passportDpi = 300

export function millimetersToPixels(mm: number) {
  return Math.round((mm / 25.4) * passportDpi)
}

export type RenderOptions = {
  size?: Size
  crop?: CropRect
  angle?: number
  horizontal?: boolean
  vertical?: boolean
  border?: number
  borderColor?: string
  background?: string
}

export function renderImage(image: HTMLImageElement, options: RenderOptions) {
  const crop = options.crop ?? {
    x: 0,
    y: 0,
    width: image.naturalWidth,
    height: image.naturalHeight,
  }
  const { width, height } = options.size ?? {
    width: Math.max(1, Math.round(crop.width)),
    height: Math.max(1, Math.round(crop.height)),
  }
  const border = options.border ?? 0
  const angle = (((options.angle ?? 0) % 360) * Math.PI) / 180
  const sin = Math.abs(Math.sin(angle))
  const cos = Math.abs(Math.cos(angle))
  const output = {
    width: Math.ceil(width * cos + height * sin - 1e-9) + border * 2,
    height: Math.ceil(width * sin + height * cos - 1e-9) + border * 2,
  }
  assertSize(output)
  const canvas = createCanvas(output.width, output.height)
  const context = get2dContext(canvas)
  if (options.background) {
    context.fillStyle = options.background
    context.fillRect(0, 0, output.width, output.height)
  }
  if (border) {
    context.fillStyle = options.borderColor ?? "#000000"
    context.fillRect(0, 0, output.width, border)
    context.fillRect(0, output.height - border, output.width, border)
    context.fillRect(0, border, border, output.height - border * 2)
    context.fillRect(
      output.width - border,
      border,
      border,
      output.height - border * 2
    )
  }
  context.imageSmoothingQuality = "high"
  context.translate(canvas.width / 2, canvas.height / 2)
  context.rotate(angle)
  context.scale(options.horizontal ? -1 : 1, options.vertical ? -1 : 1)
  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    -width / 2,
    -height / 2,
    width,
    height
  )
  return canvas
}

export function outputName(file: File, suffix: string, format: ImageFormat) {
  const base =
    file.name
      .replace(/\.[^.]*$/, "")
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")
      .trim() || "image"
  return `${base}-${suffix}.${formatNames[format].toLowerCase()}`
}

async function encode(
  canvas: HTMLCanvasElement,
  format: ImageFormat,
  quality: number
) {
  const blob = await canvasToBlob(canvas, format, quality)
  if (blob.type !== format) throw new ImageToolError("formatError")
  return blob
}

export async function withJpegDensity(blob: Blob, dpi: number): Promise<Blob> {
  const prefix = new Uint8Array(await blob.slice(0, 18).arrayBuffer())
  const jfif = [255, 224, 0, 16, 74, 70, 73, 70, 0]
  const existing = jfif.every((byte, index) => prefix[index + 2] === byte)
  const density = [1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255]
  if (existing) {
    prefix.set(density, 13)
    return new Blob([prefix, blob.slice(prefix.length)], { type: blob.type })
  }
  const header = Uint8Array.from([255, 216, ...jfif, 1, 1, ...density, 0, 0])
  return new Blob([header, blob.slice(2)], { type: blob.type })
}

export function deriveImage(
  source: ImageSource,
  suffix: string,
  format: ImageFormat,
  quality: number,
  options: RenderOptions = {},
  limit?: number
): Promise<ImageResult> {
  return withImage(source.file, async (image) => {
    let size = options.size
    let smallest: ImageResult | undefined
    const name = outputName(source.file, suffix, format)
    for (;;) {
      const canvas = renderImage(image, {
        background: format === "image/jpeg" ? "#ffffff" : undefined,
        ...options,
        size,
      })
      const dimensions = { width: canvas.width, height: canvas.height }
      try {
        const qualities =
          limit === undefined
            ? [quality]
            : [
                quality,
                quality * 0.8,
                quality * 0.6,
                quality * 0.4,
                quality * 0.2,
              ]
        for (const candidate of qualities) {
          const blob = await encode(canvas, format, candidate)
          const result = { blob, ...dimensions, format, name }
          if (limit === undefined || blob.size <= limit) return result
          if (!smallest || blob.size < smallest.blob.size) smallest = result
        }
      } finally {
        canvas.width = canvas.height = 0
      }
      if (!smallest || !limit) throw new ImageToolError("processingError")
      if (dimensions.width === 1 && dimensions.height === 1) return smallest
      const scale = Math.max(
        0.25,
        Math.min(0.75, Math.sqrt(limit / smallest.blob.size) * 0.9)
      )
      size = fitWithin(dimensions, {
        width: dimensions.width * scale,
        height: dimensions.height * scale,
      })
      if (size.width === dimensions.width && size.height === dimensions.height)
        return smallest
    }
  })
}

export function aspectLabel({ width, height }: Size) {
  let a = width
  let b = height
  while (b) [a, b] = [b, a % b]
  return `${width / a}:${height / a}`
}

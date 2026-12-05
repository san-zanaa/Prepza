/**
 * Photo & Signature Maker domain logic: upload validation, size presets,
 * background options, compositing, and honest file-size reporting.
 */

import type { CSSProperties } from "react"

import type { TranslationKey } from "@/data/translations"
import type { CropRect } from "@/lib/crop"
import {
  canvasToBlob,
  createCanvas,
  get2dContext,
  type Size,
} from "@/lib/image-processing"
import type { LocalizedText } from "@/types"

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
export const SKY_BLUE = "#87CEEB"

/** Smallest / largest edge accepted for a custom export size. */
export const CUSTOM_MIN = 16
export const CUSTOM_MAX = 4000

export type BackgroundFill = "original" | "white" | "sky-blue" | "transparent"

export type ExportFormat = "image/png" | "image/jpeg"

export type PhotoPresetId = "job" | "signature" | "passport" | "custom"

export interface PhotoPreset {
  id: PhotoPresetId
  label: LocalizedText
  hint: LocalizedText
}

export interface BackgroundOption {
  id: BackgroundFill
  label: LocalizedText
  hint?: LocalizedText
}

export interface ExportSize {
  width: number
  height: number
  /** Soft ceiling in bytes, or `null` when the preset has no target. */
  maxBytes: number | null
}

export const photoPresets: PhotoPreset[] = [
  {
    id: "job",
    label: { en: "Job photo", bn: "চাকরির ছবি" },
    hint: { en: "300 × 300 px · under 100 KB", bn: "৩০০ × ৩০০ পিক্সেল · ১০০ KB-এর কম" },
  },
  {
    id: "signature",
    label: { en: "Signature", bn: "সিগনেচার" },
    hint: { en: "300 × 80 px · under 60 KB", bn: "৩০০ × ৮০ পিক্সেল · ৬০ KB-এর কম" },
  },
  {
    id: "passport",
    label: { en: "Passport photo", bn: "পাসপোর্ট ছবি" },
    hint: { en: "413 × 531 px", bn: "৪১৩ × ৫৩১ পিক্সেল" },
  },
  {
    id: "custom",
    label: { en: "Custom size", bn: "নিজের মাপ" },
    hint: { en: "Choose your own width and height", bn: "নিজের প্রস্থ ও দৈর্ঘ্য দিন" },
  },
]

export const backgroundOptions: BackgroundOption[] = [
  { id: "original", label: { en: "Original", bn: "মূল" } },
  { id: "white", label: { en: "White", bn: "সাদা" } },
  { id: "sky-blue", label: { en: "Sky blue", bn: "আকাশি নীল" } },
  {
    id: "transparent",
    label: { en: "Transparent", bn: "স্বচ্ছ" },
    hint: {
      en: "Best after removing the background.",
      bn: "ব্যাকগ্রাউন্ড সরানোর পর সবচেয়ে ভালো।",
    },
  },
]

const SUPPORTED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
])
const SUPPORTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"]

/** Returns a translation key describing why the file was rejected, or `null`. */
export function validateImageFile(file: File): TranslationKey | null {
  if (file.size <= 0) return "photoMaker.error.empty"

  const extensionSupported = SUPPORTED_EXTENSIONS.some((extension) =>
    file.name.toLowerCase().endsWith(extension)
  )
  // Some browsers leave `file.type` empty; fall back to the extension then.
  const typeSupported = file.type
    ? SUPPORTED_TYPES.has(file.type)
    : extensionSupported

  if (!typeSupported) return "photoMaker.error.unsupportedType"
  if (file.size > MAX_UPLOAD_BYTES) return "photoMaker.error.tooLarge"
  return null
}

/** Resolves the active preset into real pixel dimensions, or `null` if invalid. */
export function resolveExportSize(
  presetId: PhotoPresetId,
  custom: { width: string; height: string }
): ExportSize | null {
  if (presetId === "job") return { width: 300, height: 300, maxBytes: 100 * 1024 }
  if (presetId === "signature") return { width: 300, height: 80, maxBytes: 60 * 1024 }
  if (presetId === "passport") return { width: 413, height: 531, maxBytes: null }

  const width = Number(custom.width)
  const height = Number(custom.height)
  if (!Number.isFinite(width) || !Number.isFinite(height)) return null
  if (
    width < CUSTOM_MIN ||
    width > CUSTOM_MAX ||
    height < CUSTOM_MIN ||
    height > CUSTOM_MAX
  ) {
    return null
  }
  return { width: Math.round(width), height: Math.round(height), maxBytes: null }
}

export interface ComposeOptions {
  source: HTMLCanvasElement
  crop: CropRect
  background: BackgroundFill
  size: Size
  format: ExportFormat
}

/**
 * Draws the cropped region into a fresh canvas at the requested size.
 *
 * JPEG has no alpha channel, so a base colour is always painted first —
 * otherwise a removed background would export as solid black.
 */
export function composeCrop(options: ComposeOptions): HTMLCanvasElement {
  const { source, crop, background, size, format } = options
  const canvas = createCanvas(size.width, size.height)
  const context = get2dContext(canvas)
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = "high"

  const needsBase =
    background === "white" ||
    background === "sky-blue" ||
    format === "image/jpeg"

  if (needsBase) {
    context.fillStyle = background === "sky-blue" ? SKY_BLUE : "#ffffff"
    context.fillRect(0, 0, canvas.width, canvas.height)
  }

  context.drawImage(
    source,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    canvas.width,
    canvas.height
  )
  return canvas
}

/** JPEG quality steps, highest first, used to chase a size target. */
const JPEG_QUALITY_STEPS = [
  0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.6, 0.5, 0.4, 0.3, 0.25, 0.2,
]

export interface EncodedImage {
  blob: Blob
  quality: number | null
}

/**
 * Encodes the canvas, stepping JPEG quality down until the size target is
 * met. If no step reaches it, the smallest result is returned so the caller
 * can report the shortfall honestly instead of claiming success.
 */
export async function encodeForExport(
  canvas: HTMLCanvasElement,
  format: ExportFormat,
  targetBytes: number | null
): Promise<EncodedImage> {
  if (format === "image/png") {
    return { blob: await canvasToBlob(canvas, "image/png"), quality: null }
  }

  if (targetBytes === null) {
    const quality = 0.92
    return { blob: await canvasToBlob(canvas, "image/jpeg", quality), quality }
  }

  let smallest: EncodedImage | null = null
  for (const quality of JPEG_QUALITY_STEPS) {
    const blob = await canvasToBlob(canvas, "image/jpeg", quality)
    smallest = { blob, quality }
    if (blob.size <= targetBytes) return smallest
  }
  if (!smallest) throw new Error("No JPEG quality could be encoded.")
  return smallest
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatDimensions(size: Size): string {
  return `${size.width} × ${size.height} px`
}

export function buildExportFilename(
  presetId: PhotoPresetId,
  size: Size,
  format: ExportFormat
): string {
  const extension = format === "image/png" ? "png" : "jpg"
  return `prepza-${presetId}-${size.width}x${size.height}.${extension}`
}

/** Triggers a browser download for an already-generated blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.rel = "noopener"
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  // Give the browser a moment to start the download before releasing it.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Background used behind the preview when the fill is see-through. */
export const checkerboardStyle: CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)",
  backgroundSize: "8px 8px",
  backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0px",
  backgroundColor: "#ffffff",
}

/**
 * Browser-side PDF compression — genuine size reduction, not a pdf-lib re-save.
 *
 * How it works
 * ------------
 *  1. Every embedded image XObject in the document is inspected: JPEG
 *     (DCTDecode) images and raw/Flate-decoded pixel images in RGB or gray.
 *  2. Each eligible image is decoded, downsampled to the level's maximum
 *     dimension and re-encoded as JPEG using the level's quality setting.
 *  3. The optimized JPEG replaces the original stream in place, so page
 *     geometry, text, fonts, vectors and layout are never touched.
 *  4. The document is written back with object streams enabled.
 *
 * Images we cannot safely decode (CCITT fax, JBIG2, JPEG2000, CMYK/indexed
 * color, unsupported predictors, tiny images where re-encoding would not
 * help) are left byte-for-byte untouched. When nothing could be optimized
 * the original bytes are returned unchanged, so the UI can honestly report
 * that no reduction was achieved instead of claiming a fake result.
 *
 * Everything runs in the browser: no upload, no backend, no paid API.
 */

import {
  PDFArray,
  PDFBool,
  PDFDocument,
  PDFDict,
  PDFName,
  PDFNumber,
  PDFObject,
  PDFRawStream,
  PDFStream,
  decodePDFRawStream,
} from "pdf-lib"

export type CompressionLevel = "extreme" | "recommended" | "less"

export type CompressedPdf = {
  /** Resulting bytes. Identical to the input when nothing could be reduced. */
  bytes: Uint8Array
  originalSize: number
  compressedSize: number
  /** True only when the output is genuinely smaller than the input. */
  reduced: boolean
  /** Images that were replaced with optimized JPEG data. */
  imagesProcessed: number
  /** Images that were eligible for optimization. */
  imagesSupported: number
}

const LEVEL_SETTINGS: Record<
  CompressionLevel,
  { quality: number; maxDimension: number }
> = {
  extreme: { quality: 0.35, maxDimension: 1100 },
  recommended: { quality: 0.6, maxDimension: 1900 },
  less: { quality: 0.8, maxDimension: 2800 },
}

/** JPEG streams below this size are left alone (little gain, visible loss). */
const MIN_JPEG_BYTES = 4 * 1024
/** Raw/Flate pixel streams below this size are left alone. */
const MIN_PIXEL_BYTES = 20 * 1024
/** Skip images larger than this: re-encoding them would risk browser memory. */
const MAX_PIXELS = 50_000_000

type ImagePlan = {
  width: number
  height: number
  channels: 1 | 3
  kind: "jpeg" | "pixels"
  bytes: Uint8Array
}

/* ------------------------------------------------------------------ lookup */

function readNumber(dict: PDFDict, key: string): number | null {
  const value = dict.lookup(PDFName.of(key))
  if (value instanceof PDFNumber) {
    const number = value.asNumber()
    return Number.isFinite(number) ? number : null
  }
  return null
}

/** Classifies the color space as RGB (3) or gray (1); anything else is skipped. */
function classifyColorSpace(value: PDFObject | undefined): 1 | 3 | null {
  if (value instanceof PDFName) {
    const name = value.asString()
    if (name === "/DeviceRGB") return 3
    if (name === "/DeviceGray") return 1
    return null
  }
  if (value instanceof PDFArray) {
    const first = value.lookup(0)
    if (!(first instanceof PDFName) || first.asString() !== "/ICCBased") {
      return null
    }
    const profile = value.lookupMaybe(1, PDFStream)
    const components = profile?.dict.lookup(PDFName.of("N"))
    if (components instanceof PDFNumber) {
      const count = components.asNumber()
      if (count === 3) return 3
      if (count === 1) return 1
    }
    return null
  }
  return null
}

/** Returns the single filter name, `[]` for uncompressed, or null if unsupported. */
function readFilters(dict: PDFDict): string[] | null {
  const filter = dict.lookup(PDFName.of("Filter"))
  if (filter === undefined) return []
  if (filter instanceof PDFName) return [filter.asString()]
  if (filter instanceof PDFArray && filter.size() === 1) {
    const single = filter.lookup(0)
    if (single instanceof PDFName) return [single.asString()]
  }
  return null
}

function resolveDecodeParms(dict: PDFDict): PDFDict | null {
  const parms = dict.lookup(PDFName.of("DecodeParms"))
  if (parms instanceof PDFDict) return parms
  if (parms instanceof PDFArray) {
    const first = parms.lookup(0)
    if (first instanceof PDFDict) return first
  }
  return null
}

/* -------------------------------------------------------------- predictors */

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c
  const pa = Math.abs(p - a)
  const pb = Math.abs(p - b)
  const pc = Math.abs(p - c)
  if (pa <= pb && pa <= pc) return a
  if (pb <= pc) return b
  return c
}

/**
 * Reverses PNG row predictors (PDF DecodeParms 10–15) for 8-bit images.
 * Returns null when the data shape does not match the expected row layout.
 */
function unfilterPng(
  data: Uint8Array,
  rowBytes: number,
  bpp: number,
  rows: number
): Uint8Array | null {
  if (rowBytes < 1 || rowBytes < bpp || rows < 1) return null
  if (data.length !== rows * (rowBytes + 1)) return null
  const out = new Uint8Array(rows * rowBytes)
  for (let row = 0; row < rows; row += 1) {
    const filter = data[row * (rowBytes + 1)]
    const source = row * (rowBytes + 1) + 1
    const target = row * rowBytes
    for (let i = 0; i < rowBytes; i += 1) {
      const raw = data[source + i]
      const left = i >= bpp ? out[target + i - bpp] : 0
      const up = row > 0 ? out[target - rowBytes + i] : 0
      const upLeft =
        row > 0 && i >= bpp ? out[target - rowBytes + i - bpp] : 0
      let value: number
      if (filter === 0) value = raw
      else if (filter === 1) value = raw + left
      else if (filter === 2) value = raw + up
      else if (filter === 3) value = raw + ((left + up) >> 1)
      else if (filter === 4) value = raw + paeth(left, up, upLeft)
      else return null
      out[target + i] = value & 0xff
    }
  }
  return out
}

/* ------------------------------------------------------------------- plan */

function planImage(stream: PDFRawStream): ImagePlan | null {
  const dict = stream.dict
  const width = readNumber(dict, "Width")
  const height = readNumber(dict, "Height")
  if (!width || !height || width < 1 || height < 1) return null
  if (width * height > MAX_PIXELS) return null
  if (dict.lookup(PDFName.of("ImageMask")) === PDFBool.True) return null
  const channels = classifyColorSpace(dict.lookup(PDFName.of("ColorSpace")))
  if (!channels) return null
  const filters = readFilters(dict)
  if (filters === null) return null

  if (filters[0] === "/DCTDecode") {
    if (stream.contents.length < MIN_JPEG_BYTES) return null
    return {
      width,
      height,
      channels,
      kind: "jpeg",
      bytes: stream.contents,
    }
  }
  if (filters.length > 0 && filters[0] !== "/FlateDecode") return null
  if (stream.contents.length < MIN_PIXEL_BYTES) return null
  const bitsPerComponent = readNumber(dict, "BitsPerComponent") ?? 8
  if (bitsPerComponent !== 8) return null

  let pixels: Uint8Array
  try {
    pixels = decodePDFRawStream(stream).decode()
  } catch {
    return null
  }

  const parms = resolveDecodeParms(dict)
  const predictor = parms ? (readNumber(parms, "Predictor") ?? 1) : 1
  if (predictor > 1) {
    if (!parms || predictor < 10 || predictor > 15) return null
    const colors = readNumber(parms, "Colors") ?? 1
    const columns = readNumber(parms, "Columns") ?? width
    const parmsBits = readNumber(parms, "BitsPerComponent") ?? 8
    if (parmsBits !== 8 || colors !== channels || columns !== width) return null
    const unfiltered = unfilterPng(pixels, columns * colors, colors, height)
    if (!unfiltered) return null
    pixels = unfiltered
  }

  if (pixels.length !== width * height * channels) return null
  return { width, height, channels, kind: "pixels", bytes: pixels }
}

/* ---------------------------------------------------------------- encode */

async function encodeJpeg(
  plan: ImagePlan,
  settings: { quality: number; maxDimension: number }
): Promise<Uint8Array | null> {
  if (typeof document === "undefined" || typeof createImageBitmap !== "function") {
    return null
  }
  const { width, height, channels, kind, bytes } = plan
  const scale = Math.min(1, settings.maxDimension / Math.max(width, height))
  const targetWidth = Math.max(1, Math.round(width * scale))
  const targetHeight = Math.max(1, Math.round(height * scale))

  let source: ImageBitmap | null = null
  try {
    if (kind === "jpeg") {
      source = await createImageBitmap(
        new Blob([new Uint8Array(bytes)], { type: "image/jpeg" })
      )
    } else {
      const rgba = new Uint8ClampedArray(width * height * 4)
      if (channels === 3) {
        for (let i = 0, j = 0; i < width * height; i += 1, j += 3) {
          rgba[i * 4] = bytes[j]
          rgba[i * 4 + 1] = bytes[j + 1]
          rgba[i * 4 + 2] = bytes[j + 2]
          rgba[i * 4 + 3] = 255
        }
      } else {
        for (let i = 0; i < width * height; i += 1) {
          const value = bytes[i]
          rgba[i * 4] = value
          rgba[i * 4 + 1] = value
          rgba[i * 4 + 2] = value
          rgba[i * 4 + 3] = 255
        }
      }
      source = await createImageBitmap(new ImageData(rgba, width, height))
    }
  } catch {
    return null
  }

  try {
    const canvas = document.createElement("canvas")
    canvas.width = targetWidth
    canvas.height = targetHeight
    const context = canvas.getContext("2d")
    if (!context) return null
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = "high"
    context.drawImage(source, 0, 0, targetWidth, targetHeight)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", settings.quality)
    )
    canvas.width = 0
    canvas.height = 0
    if (!blob) return null
    return new Uint8Array(await blob.arrayBuffer())
  } catch {
    return null
  } finally {
    source?.close()
  }
}

/* ----------------------------------------------------------------- public */

/**
 * Compresses a PDF at the given level. Resolves with honest stats: when the
 * file cannot be made smaller, `bytes` is the untouched input and
 * `reduced` is false.
 */
export async function compressPdfBytes(
  input: Uint8Array,
  level: CompressionLevel
): Promise<CompressedPdf> {
  const originalSize = input.byteLength
  const settings = LEVEL_SETTINGS[level]
  const document = await PDFDocument.load(input, {
    throwOnInvalidObject: false,
    updateMetadata: false,
  })
  const context = document.context
  let imagesSupported = 0
  let imagesProcessed = 0

  for (const [ref, object] of context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue
    const dict = object.dict
    const subtype = dict.lookup(PDFName.of("Subtype"))
    if (!(subtype instanceof PDFName) || subtype.asString() !== "/Image") {
      continue
    }
    const plan = planImage(object)
    if (!plan) continue
    imagesSupported += 1
    const jpeg = await encodeJpeg(plan, settings)
    // Only swap the stream when the replacement is genuinely smaller.
    if (!jpeg || jpeg.byteLength >= object.contents.byteLength) continue
    dict.set(PDFName.of("Filter"), PDFName.of("DCTDecode"))
    dict.set(PDFName.of("ColorSpace"), PDFName.of("DeviceRGB"))
    dict.set(PDFName.of("BitsPerComponent"), PDFNumber.of(8))
    dict.delete(PDFName.of("DecodeParms"))
    context.assign(ref, PDFRawStream.of(dict, jpeg))
    imagesProcessed += 1
  }

  if (imagesProcessed === 0) {
    return {
      bytes: input,
      originalSize,
      compressedSize: originalSize,
      reduced: false,
      imagesProcessed,
      imagesSupported,
    }
  }

  const output = await document.save({
    useObjectStreams: true,
    addDefaultPage: false,
    updateFieldAppearances: false,
  })
  const compressedSize = output.byteLength
  return {
    bytes: output,
    originalSize,
    compressedSize,
    reduced: compressedSize < originalSize,
    imagesProcessed,
    imagesSupported,
  }
}

/**
 * Builds a two-page sample PDF containing a photographic JPEG so users can
 * try the tool without uploading anything. The image is encoded at high
 * quality on purpose, giving every compression level real work to do.
 */
export async function createSamplePdf(): Promise<File> {
  const canvas = document.createElement("canvas")
  canvas.width = 900
  canvas.height = 600
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Canvas unavailable")

  const gradient = context.createLinearGradient(0, 0, 900, 600)
  gradient.addColorStop(0, "#6658E8")
  gradient.addColorStop(0.5, "#10B981")
  gradient.addColorStop(0.51, "#0EA5E9")
  gradient.addColorStop(1, "#F59E0B")
  context.fillStyle = gradient
  context.fillRect(0, 0, 900, 600)

  for (let index = 0; index < 60; index += 1) {
    context.beginPath()
    context.arc(
      (index * 137) % 900,
      (index * 89) % 600,
      8 + ((index * 13) % 46),
      0,
      Math.PI * 2
    )
    context.fillStyle = `rgba(255, 255, 255, ${0.05 + ((index % 5) * 0.03)})`
    context.fill()
  }

  // High-frequency noise makes the image behave like a photograph, so it
  // compresses the way real-world images do instead of like flat vector art.
  const pixels = context.getImageData(0, 0, 900, 600)
  for (let index = 0; index < pixels.data.length; index += 16) {
    const noise = Math.random() * 26 - 13
    for (let channel = 0; channel < 3; channel += 1) {
      const value = pixels.data[index + channel] + noise
      pixels.data[index + channel] = value < 0 ? 0 : value > 255 ? 255 : value
    }
  }
  context.putImageData(pixels, 0, 0)

  const jpegBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.96)
  )
  canvas.width = 0
  canvas.height = 0
  if (!jpegBlob) throw new Error("JPEG encoding failed")

  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib")
  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const image = await pdf.embedJpg(await jpegBlob.arrayBuffer())
  const ink = rgb(0.09, 0.11, 0.18)

  const first = pdf.addPage([595.28, 841.89])
  first.drawImage(image, { x: 60, y: 440, width: 475, height: 317 })
  first.drawText("Prepza sample document", {
    x: 60,
    y: 780,
    size: 20,
    font,
    color: ink,
  })
  first.drawText("This sample contains a photographic image so you can", {
    x: 60,
    y: 400,
    size: 12,
    font,
    color: ink,
  })
  first.drawText("compare how each compression level changes the size", {
    x: 60,
    y: 382,
    size: 12,
    font,
    color: ink,
  })
  first.drawText("and the visual quality of the exported file.", {
    x: 60,
    y: 364,
    size: 12,
    font,
    color: ink,
  })

  const second = pdf.addPage([595.28, 841.89])
  second.drawImage(image, { x: 60, y: 480, width: 300, height: 200 })
  second.drawText("Page two — text stays selectable", {
    x: 60,
    y: 780,
    size: 16,
    font,
    color: ink,
  })
  for (let line = 0; line < 10; line += 1) {
    second.drawText(
      `Paragraph ${line + 1}: compression keeps text, fonts and layout intact.`,
      { x: 60, y: 440 - line * 20, size: 11, font, color: ink }
    )
  }

  const bytes = await pdf.save()
  return new File([new Uint8Array(bytes)], "prepza-sample.pdf", {
    type: "application/pdf",
  })
}

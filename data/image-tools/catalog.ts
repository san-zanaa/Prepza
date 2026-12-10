import {
  Aperture,
  Archive,
  Crop,
  FileImage,
  FileText,
  FlipHorizontal2,
  Frame,
  Image,
  Info,
  Maximize2,
  Minimize2,
  Palette,
  PaintBucket,
  Pipette,
  RotateCw,
  ScanFace,
  Signature,
  SlidersHorizontal,
} from "lucide-react"
import type { LocalizedText, Tool } from "@/types"

export const imageSuite = {
  name: { en: "Image Tools" },
  description: {
    en: "Resize, compress, convert, and edit your images with simple and powerful tools.",
  },
}

const definitions = [
  [
    "image-resizer",
    Maximize2,
    "Image Resizer",
    "Resize an image to specific pixel dimensions.",
  ],
  [
    "image-compressor",
    Minimize2,
    "Image Compressor",
    "Adjust quality and compare file sizes.",
  ],
  [
    "image-cropper",
    Crop,
    "Image Cropper",
    "Crop freely or use a preset aspect ratio.",
  ],
  [
    "image-rotator",
    RotateCw,
    "Image Rotator",
    "Rotate an image by any angle.",
  ],
  [
    "image-flipper",
    FlipHorizontal2,
    "Image Flipper",
    "Mirror images horizontally, vertically, or both.",
  ],
  [
    "image-border-maker",
    Frame,
    "Image Border Maker",
    "Add a solid border in any color.",
  ],
  [
    "image-background-color-changer",
    PaintBucket,
    "Image Background Color Changer",
    "Fill transparent areas with a solid color.",
  ],
  [
    "jpg-to-png",
    Image,
    "JPG to PNG",
    "Convert a JPEG image to PNG.",
  ],
  [
    "png-to-jpg",
    FileImage,
    "PNG to JPG",
    "Convert a PNG to JPEG with a background of your choice.",
  ],
  [
    "webp-converter",
    Aperture,
    "WEBP Converter",
    "Convert between WebP and JPG or PNG.",
  ],
  [
    "image-to-pdf",
    FileText,
    "Image to PDF",
    "Arrange images and export them as a PDF.",
  ],
  [
    "passport-photo-maker",
    ScanFace,
    "Passport Photo Maker",
    "Crop a portrait to a selected physical size.",
  ],
  [
    "signature-resizer",
    Signature,
    "Signature Resizer",
    "Resize a scanned signature with optional transparency.",
  ],
  [
    "image-kb-controller",
    SlidersHorizontal,
    "Image KB Controller",
    "Reduce quality and dimensions to approach a file-size limit.",
  ],
  [
    "image-dimension-checker",
    Info,
    "Image Dimension Checker",
    "Inspect and copy the dimensions and file details of an image.",
  ],
  [
    "bulk-image-resizer",
    Archive,
    "Bulk Image Resizer",
    "Resize a batch of images and download them as a ZIP.",
  ],
  [
    "color-picker",
    Pipette,
    "Color Picker",
    "Pick a color and copy its HEX, RGB, or HSL value.",
  ],
  [
    "hex-to-rgb",
    Palette,
    "HEX to RGB Converter",
    "Convert three- or six-digit HEX to RGB.",
  ],
] as const

export type ImageToolId = (typeof definitions)[number][0]
export const imageTools = definitions.map(
  ([id, icon, en, descriptionEn]) =>
    ({
      id,
      href: `/${id}`,
      icon,
      name: { en },
      description: { en: descriptionEn },
      status: "available",
      plan: [],
    }) satisfies Tool
)

const groups = [
  {
    id: "image-editing",
    label: { en: "Image Editing & Resizing" },
    icon: Crop,
    start: 0,
    end: 7,
  },
  {
    id: "image-converters",
    label: { en: "Image Format Converters" },
    icon: FileImage,
    start: 7,
    end: 11,
  },
  {
    id: "image-special",
    label: { en: "Special Purpose Image Tools" },
    icon: Frame,
    start: 11,
    end: 16,
  },
  {
    id: "image-colors",
    label: { en: "Color Tools" },
    icon: Palette,
    start: 16,
    end: 18,
  },
] satisfies {
  id: string
  label: LocalizedText
  icon: typeof Image
  start: number
  end: number
}[]

export const imageToolGroups = groups.map(({ start, end, ...group }) => ({
  ...group,
  toolIds: imageTools.slice(start, end).map(({ id }) => id),
}))

export const imageHub: Tool = {
  id: "image-tools",
  href: "/image-tools",
  ...imageSuite,
  icon: Image,
  status: "available",
  plan: [],
}

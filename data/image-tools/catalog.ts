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
  name: { en: "Image Tools", bn: "ছবির টুলস" },
  description: {
    en: "Resize, compress, convert, and edit your images with simple and powerful tools.",
    bn: "সহজ টুল দিয়ে ছবির আকার বদলান, সংকুচিত করুন, ফরম্যাট পাল্টান ও সম্পাদনা করুন।",
  },
}

const definitions = [
  [
    "image-resizer",
    Maximize2,
    "Image Resizer",
    "ছবির আকার পরিবর্তন",
    "Resize an image to specific pixel dimensions.",
    "নির্দিষ্ট পিক্সেল মাপে ছবির আকার বদলান।",
  ],
  [
    "image-compressor",
    Minimize2,
    "Image Compressor",
    "ছবি সংকোচন",
    "Adjust quality and compare file sizes.",
    "মান সমন্বয় করে ফাইলের আকার তুলনা করুন।",
  ],
  [
    "image-cropper",
    Crop,
    "Image Cropper",
    "ছবি ক্রপ",
    "Crop freely or use a preset aspect ratio.",
    "নিজের মতো বা নির্দিষ্ট অনুপাতে ছবি কাটুন।",
  ],
  [
    "image-rotator",
    RotateCw,
    "Image Rotator",
    "ছবি ঘোরানো",
    "Rotate an image by any angle.",
    "যেকোনো কোণে ছবি ঘোরান।",
  ],
  [
    "image-flipper",
    FlipHorizontal2,
    "Image Flipper",
    "ছবি উল্টানো",
    "Mirror images horizontally, vertically, or both.",
    "ছবি আড়াআড়ি, ওপর-নিচে বা দুই দিকেই উল্টান।",
  ],
  [
    "image-border-maker",
    Frame,
    "Image Border Maker",
    "ছবির বর্ডার তৈরি",
    "Add a solid border in any color.",
    "পছন্দের রঙে ছবির চারপাশে বর্ডার দিন।",
  ],
  [
    "image-background-color-changer",
    PaintBucket,
    "Image Background Color Changer",
    "ছবির পটভূমির রং পরিবর্তন",
    "Fill transparent areas with a solid color.",
    "ছবির স্বচ্ছ অংশে রং দিন।",
  ],
  [
    "jpg-to-png",
    Image,
    "JPG to PNG",
    "JPG থেকে PNG",
    "Convert a JPEG image to PNG.",
    "JPEG ছবি PNG-তে রূপান্তর করুন।",
  ],
  [
    "png-to-jpg",
    FileImage,
    "PNG to JPG",
    "PNG থেকে JPG",
    "Convert a PNG to JPEG with a background of your choice.",
    "পছন্দের পটভূমি দিয়ে PNG ছবি JPEG-এ বদলান।",
  ],
  [
    "webp-converter",
    Aperture,
    "WEBP Converter",
    "WEBP কনভার্টার",
    "Convert between WebP and JPG or PNG.",
    "WebP এবং JPG বা PNG-এর মধ্যে রূপান্তর করুন।",
  ],
  [
    "image-to-pdf",
    FileText,
    "Image to PDF",
    "ছবি থেকে PDF",
    "Arrange images and export them as a PDF.",
    "ছবিগুলো সাজিয়ে PDF ডাউনলোড করুন।",
  ],
  [
    "passport-photo-maker",
    ScanFace,
    "Passport Photo Maker",
    "পাসপোর্ট ছবি তৈরি",
    "Crop a portrait to a selected physical size.",
    "নির্বাচিত প্রিন্ট মাপে প্রতিকৃতি ক্রপ করুন।",
  ],
  [
    "signature-resizer",
    Signature,
    "Signature Resizer",
    "স্বাক্ষরের আকার পরিবর্তন",
    "Resize a scanned signature with optional transparency.",
    "স্ক্যান করা স্বাক্ষরের আকার বদলান ও চাইলে স্বচ্ছতা রাখুন।",
  ],
  [
    "image-kb-controller",
    SlidersHorizontal,
    "Image KB Controller",
    "ছবির KB নিয়ন্ত্রণ",
    "Reduce quality and dimensions to approach a file-size limit.",
    "ফাইলের আকার সীমার মধ্যে আনতে মান ও মাপ কমান।",
  ],
  [
    "image-dimension-checker",
    Info,
    "Image Dimension Checker",
    "ছবির মাপ যাচাই",
    "Inspect and copy the dimensions and file details of an image.",
    "ছবির মাপ ও ফাইলের বিবরণ দেখুন ও কপি করুন।",
  ],
  [
    "bulk-image-resizer",
    Archive,
    "Bulk Image Resizer",
    "একসঙ্গে ছবির আকার পরিবর্তন",
    "Resize a batch of images and download them as a ZIP.",
    "একসঙ্গে কয়েকটি ছবির আকার বদলে ZIP ডাউনলোড করুন।",
  ],
  [
    "color-picker",
    Pipette,
    "Color Picker",
    "রং নির্বাচন",
    "Pick a color and copy its HEX, RGB, or HSL value.",
    "রং বেছে তার HEX, RGB বা HSL মান কপি করুন।",
  ],
  [
    "hex-to-rgb",
    Palette,
    "HEX to RGB Converter",
    "HEX থেকে RGB",
    "Convert three- or six-digit HEX to RGB.",
    "তিন বা ছয় অঙ্কের HEX থেকে RGB বের করুন।",
  ],
] as const

export type ImageToolId = (typeof definitions)[number][0]
export const imageTools = definitions.map(
  ([id, icon, en, bn, descriptionEn, descriptionBn]) =>
    ({
      id,
      href: `/${id}`,
      icon,
      name: { en, bn },
      description: { en: descriptionEn, bn: descriptionBn },
      status: "available",
      plan: [],
    }) satisfies Tool
)

const groups = [
  {
    id: "image-editing",
    label: { en: "Image Editing & Resizing", bn: "ছবি সম্পাদনা ও আকার পরিবর্তন" },
    icon: Crop,
    start: 0,
    end: 7,
  },
  {
    id: "image-converters",
    label: { en: "Image Format Converters", bn: "ছবির ফরম্যাট রূপান্তর" },
    icon: FileImage,
    start: 7,
    end: 11,
  },
  {
    id: "image-special",
    label: { en: "Special Purpose Image Tools", bn: "বিশেষ কাজের ছবির টুলস" },
    icon: Frame,
    start: 11,
    end: 16,
  },
  {
    id: "image-colors",
    label: { en: "Color Tools", bn: "রঙের টুলস" },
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

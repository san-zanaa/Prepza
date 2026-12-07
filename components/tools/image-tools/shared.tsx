"use client"

import Image from "next/image"
import Link from "next/link"
import {
  ChevronRight,
  Download,
  ImagePlus,
  LoaderCircle,
  Upload,
} from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePreferences } from "@/contexts/PreferencesContext"
import {
  imageHub,
  imageTools,
  type ImageToolId,
} from "@/data/image-tools/catalog"
import { imageCopy, type ImageCopyKey } from "@/data/image-tools/translations"
import { downloadBlob, checkerboardStyle, formatBytes } from "@/lib/photo-maker"
import {
  formatNames,
  imageError,
  inspectImage,
  maxBatch,
  maxFiles,
  type ImageFormat,
  type ImageSource,
} from "@/lib/image-tools/image"

export function useImageCopy() {
  const { language } = usePreferences()
  return (key: ImageCopyKey) => imageCopy[key][language === "bn" ? 1 : 0]
}

export const panel =
  "min-w-0 space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-5"
export const columns = "grid items-start gap-4 xl:grid-cols-2"

export function ImageToolShell({
  id,
  children,
}: {
  id: ImageToolId
  children: ReactNode
}) {
  const { language } = usePreferences()
  const t = useImageCopy()
  const tool = imageTools.find((item) => item.id === id)!
  const Icon = tool.icon
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <nav
        aria-label={imageHub.name[language]}
        className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
      >
        <Link
          className="hover:text-brand focus-visible:outline-2"
          href={imageHub.href}
        >
          {imageHub.name[language]}
        </Link>
        <ChevronRight aria-hidden className="size-4" />
        <span aria-current="page">{tool.name[language]}</span>
      </nav>
      <header className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
          <Icon aria-hidden className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {tool.name[language]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {tool.description[language]}
          </p>
          {id !== "color-picker" && id !== "hex-to-rgb" && (
            <p className="mt-1 text-sm text-muted-foreground">{t("privacy")}</p>
          )}
        </div>
      </header>
      {children}
    </div>
  )
}

export function useUploads(allowed: readonly ImageFormat[], multiple = false) {
  const [images, setImages] = useState<ImageSource[]>([])
  const [errors, setErrors] = useState<{ file: string; key: ImageCopyKey }[]>(
    []
  )
  const [loading, setLoading] = useState(false)
  const reading = useRef(false)

  async function addFiles(files: File[]) {
    if (!files.length || reading.current) return
    if (!multiple && files.length !== 1) {
      setErrors([{ file: "", key: "selectOne" }])
      return
    }
    reading.current = true
    setLoading(true)
    setErrors([])
    const next = multiple ? [...images] : []
    const messages: typeof errors = []
    let bytes = next.reduce((total, image) => total + image.file.size, 0)
    try {
      for (const file of files) {
        if (
          next.length >= maxFiles ||
          (multiple && bytes + file.size > maxBatch)
        ) {
          messages.push({ file: file.name, key: "batchLimit" })
          continue
        }
        try {
          next.push(await inspectImage(file, allowed))
          bytes += file.size
        } catch (error) {
          messages.push({ file: file.name, key: imageError(error) })
        }
      }
      if (next.length) setImages(next)
      setErrors(messages)
    } finally {
      reading.current = false
      setLoading(false)
    }
  }

  function replaceImages(next: ImageSource[]) {
    setImages(next)
    setErrors([])
  }

  return { images, errors, loading, addFiles, replaceImages }
}

export function UploadArea({
  uploads,
  allowed,
  multiple = false,
  disabled = false,
}: {
  uploads: ReturnType<typeof useUploads>
  allowed: readonly ImageFormat[]
  multiple?: boolean
  disabled?: boolean
}) {
  const t = useImageCopy()
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const busy = disabled || uploads.loading
  return (
    <div className="space-y-2">
      <div
        className={`rounded-xl border border-dashed p-4 text-center transition-colors ${dragging ? "border-primary bg-accent" : "border-border bg-muted/40"}`}
        onDragOver={(event) => {
          event.preventDefault()
          if (!busy) setDragging(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          if (!busy) void uploads.addFiles(Array.from(event.dataTransfer.files))
        }}
      >
        <Upload aria-hidden className="mx-auto mb-2 size-5 text-brand" />
        <p className="text-sm font-medium">{t("upload")}</p>
        <p className="my-2 text-xs text-muted-foreground">
          {allowed.map((format) => formatNames[format]).join(", ")} ·{" "}
          {t("maxFile")}
        </p>
        <input
          ref={input}
          type="file"
          hidden
          multiple={multiple}
          disabled={busy}
          accept={allowed
            .flatMap((format) =>
              format === "image/jpeg" ? [format, ".jpg", ".jpeg"] : [format]
            )
            .join(",")}
          onChange={(event) => {
            void uploads.addFiles(Array.from(event.target.files ?? []))
            event.target.value = ""
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {uploads.images.length
            ? t(multiple ? "add" : "replace")
            : t("browse")}
        </Button>
      </div>
      {uploads.loading && (
        <p role="status" className="text-sm text-muted-foreground">
          {t("loading")}
        </p>
      )}
      {!!uploads.errors.length && (
        <ul
          role="alert"
          className="space-y-1 text-sm break-all text-destructive"
        >
          {uploads.errors.map(({ file, key }, index) => (
            <li key={index}>
              {file && <span className="font-medium">{file} · </span>}
              {t(key)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function LocalPreview({
  blob,
  width,
  height,
  alt,
  thumbnail = false,
}: {
  blob: Blob
  width: number
  height: number
  alt: string
  thumbnail?: boolean
}) {
  const [resource, setResource] = useState<{ blob: Blob; url: string }>()
  useEffect(() => {
    const url = URL.createObjectURL(blob)
    let active = true
    queueMicrotask(() => {
      if (active) setResource({ blob, url })
    })
    return () => {
      active = false
      URL.revokeObjectURL(url)
    }
  }, [blob])
  return (
    <div
      className={
        thumbnail
          ? "grid size-12 shrink-0 place-items-center overflow-hidden rounded-md"
          : "grid min-h-36 place-items-center overflow-hidden rounded-lg border border-border p-2"
      }
      style={checkerboardStyle}
    >
      {resource?.blob === blob && (
        <Image
          unoptimized
          src={resource.url}
          alt={alt}
          width={width}
          height={height}
          className={
            thumbnail
              ? "size-12 object-contain"
              : "h-auto max-h-96 w-auto max-w-full object-contain"
          }
        />
      )}
    </div>
  )
}

export function EmptyPreview({ label }: { label: string }) {
  return (
    <div className="grid min-h-36 place-content-center justify-items-center gap-2 rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
      <ImagePlus aria-hidden className="size-6" />
      {label}
    </div>
  )
}

export function FileLabel({ image }: { image: ImageSource }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-medium" title={image.file.name}>
        {image.file.name}
      </p>
      <p className="text-xs text-muted-foreground">
        {image.width} × {image.height} px · {formatNames[image.format]} ·{" "}
        {formatBytes(image.file.size)}
      </p>
    </div>
  )
}

export function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="block min-w-0 space-y-1.5 text-sm font-medium">
      <span className="block">{label}</span>
      {children}
    </label>
  )
}

export function Select(props: ComponentProps<"select">) {
  return (
    <select
      {...props}
      className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
    />
  )
}

export function Toggle({
  label,
  checked,
  change,
}: {
  label: string
  checked: boolean
  change: (value: boolean) => void
}) {
  return (
    <label className="flex min-h-9 items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-primary"
        checked={checked}
        onChange={(event) => change(event.target.checked)}
      />
      {label}
    </label>
  )
}

export function Dimensions({
  width,
  height,
  locked,
  change,
  toggle,
}: {
  width: string
  height: string
  locked: boolean
  change: (axis: "width" | "height", value: string) => void
  toggle: (value: boolean) => void
}) {
  const t = useImageCopy()
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t("width")}>
          <Input
            type="number"
            min={1}
            max={8192}
            step={1}
            value={width}
            onChange={(event) => change("width", event.target.value)}
          />
        </Field>
        <Field label={t("height")}>
          <Input
            type="number"
            min={1}
            max={8192}
            step={1}
            value={height}
            onChange={(event) => change("height", event.target.value)}
          />
        </Field>
      </div>
      <Toggle label={t("lock")} checked={locked} change={toggle} />
    </div>
  )
}

export function DownloadButton({
  blob,
  name,
  label,
}: {
  blob: Blob
  name: string
  label?: string
}) {
  const t = useImageCopy()
  return (
    <Button type="button" size="lg" onClick={() => downloadBlob(blob, name)}>
      <Download aria-hidden />
      {label ?? t("download")}
    </Button>
  )
}

export function BusyLabel({ label }: { label: string }) {
  return (
    <>
      <LoaderCircle className="motion-safe:animate-spin" aria-hidden />
      {label}
    </>
  )
}

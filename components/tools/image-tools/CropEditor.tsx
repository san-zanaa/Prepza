"use client"

import { useEffect, useState } from "react"
import { PhotoStage } from "@/components/tools/photo-maker/PhotoStage"
import { blobToCanvas } from "@/lib/image-processing"
import type { CropRect } from "@/lib/crop"
import type { ImageSource } from "@/lib/image-tools/image"
import { useImageCopy } from "./shared"

export function CropEditor({
  image,
  crop,
  aspect,
  busy,
  change,
}: {
  image: ImageSource
  crop: CropRect
  aspect: number | null
  busy: boolean
  change: (crop: CropRect) => void
}) {
  const t = useImageCopy()
  const [canvas, setCanvas] = useState<HTMLCanvasElement>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    let loaded: HTMLCanvasElement | undefined
    void blobToCanvas(image.file)
      .then((next) => {
        loaded = next
        if (active) setCanvas(next)
        else next.width = next.height = 0
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
      if (loaded) loaded.width = loaded.height = 0
    }
  }, [image])
  if (failed)
    return (
      <p role="alert" className="text-sm text-destructive">
        {t("decodeError")}
      </p>
    )
  if (!canvas)
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {t("loading")}
      </p>
    )
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{t("cropHelp")}</p>
      <PhotoStage
        source={canvas}
        crop={crop}
        aspect={aspect}
        busy={busy}
        onCropChange={change}
      />
    </div>
  )
}

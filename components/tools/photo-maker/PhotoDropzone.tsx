"use client"

import { useRef, useState, type DragEvent } from "react"
import { ImageUp } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"

type PhotoDropzoneProps = {
  disabled?: boolean
  onSelect: (file: File) => void
}

const ACCEPTED_TYPES = "image/jpeg,image/jpg,image/png,image/webp"

export function PhotoDropzone({ disabled = false, onSelect }: PhotoDropzoneProps) {
  const { t } = useTranslations()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)

  function handleFiles(files: FileList | null) {
    const file = files?.[0]
    if (file) onSelect(file)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    if (disabled) return
    handleFiles(event.dataTransfer.files)
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault()
        if (!disabled) setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={[
        "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors",
        dragging
          ? "border-primary bg-accent"
          : "border-border bg-background hover:border-primary/40",
        disabled ? "pointer-events-none opacity-60" : "",
      ].join(" ")}
    >
      <input
        ref={inputRef}
        id="photo-maker-upload"
        type="file"
        accept={ACCEPTED_TYPES}
        className="sr-only"
        disabled={disabled}
        onChange={(event) => {
          handleFiles(event.target.files)
          // Allow re-selecting the same file after a rejection.
          event.target.value = ""
        }}
      />

      <span
        aria-hidden
        className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground"
      >
        <ImageUp className="size-5" />
      </span>

      <label
        htmlFor="photo-maker-upload"
        className="cursor-pointer rounded-lg text-sm font-medium text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary"
      >
        {t("photoMaker.chooseFile")}
      </label>

      <p className="text-sm text-muted-foreground">{t("photoMaker.dropHint")}</p>
      <p className="text-xs text-muted-foreground">{t("photoMaker.allowedTypes")}</p>
    </div>
  )
}

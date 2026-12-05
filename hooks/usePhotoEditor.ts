"use client"

import { useCallback, useRef, useState } from "react"

import type { TranslationKey } from "@/data/translations"
import {
  fitFrame,
  rotateCrop,
  type CropRect,
  type FrameSize,
} from "@/lib/crop"
import {
  blobToCanvas,
  canvasToBlob,
  cloneCanvas,
  rotateCanvas,
} from "@/lib/image-processing"
import {
  composeCrop,
  encodeForExport,
  validateImageFile,
  type BackgroundFill,
  type ExportFormat,
  type ExportSize,
} from "@/lib/photo-maker"

export interface RemovalState {
  active: boolean
  /** `0..1` while known, `null` when the browser cannot report progress. */
  progress: number | null
}

export interface ExportResult {
  blob: Blob
  width: number
  height: number
  format: ExportFormat
  quality: number | null
  bytes: number
  targetBytes: number | null
  meetsTarget: boolean | null
}

export interface ExportState {
  active: boolean
  result: ExportResult | null
}

const PROGRESS_EPSILON = 0.02

/**
 * Owns every piece of Photo Maker state: the upright working canvas, the crop
 * rectangle, background-removal progress, and the last verified export.
 *
 * The canvas lives in React state (so the preview re-renders) but is mirrored
 * in a ref so long-lived callbacks never capture a stale image.
 */
export function usePhotoEditor() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<TranslationKey | null>(null)
  const [source, setSource] = useState<HTMLCanvasElement | null>(null)
  const [crop, setCrop] = useState<CropRect | null>(null)
  const [aspect, setAspectState] = useState<number | null>(null)
  const [background, setBackgroundState] = useState<BackgroundFill>("white")
  const [file, setFile] = useState<{ name: string; bytes: number } | null>(null)
  const [removal, setRemoval] = useState<RemovalState>({
    active: false,
    progress: null,
  })
  const [exportState, setExportState] = useState<ExportState>({
    active: false,
    result: null,
  })

  const sourceRef = useRef<HTMLCanvasElement | null>(null)
  const originalRef = useRef<HTMLCanvasElement | null>(null)
  const aspectRef = useRef<number | null>(null)
  const busyRef = useRef(false)
  const progressRef = useRef(-1)

  const clearExportResult = useCallback(() => {
    setExportState((state) => state.result ? { ...state, result: null } : state)
  }, [])

  const setBackground = useCallback((fill: BackgroundFill) => {
    if (busyRef.current) return
    setBackgroundState(fill)
    clearExportResult()
  }, [clearExportResult])

  const commitSource = useCallback((next: HTMLCanvasElement) => {
    sourceRef.current = next
    setSource(next)
  }, [])

  const loadFile = useCallback(
    async (uploaded: File) => {
      const rejection = validateImageFile(uploaded)
      if (rejection) {
        setError(rejection)
        return
      }
      if (busyRef.current) return

      busyRef.current = true
      setLoading(true)
      setError(null)
      setExportState({ active: false, result: null })

      try {
        const canvas = await blobToCanvas(uploaded)
        const frame: FrameSize = { width: canvas.width, height: canvas.height }
        originalRef.current = cloneCanvas(canvas)
        commitSource(canvas)
        setFile({ name: uploaded.name, bytes: uploaded.size })
        setCrop(fitFrame(frame, null, aspectRef.current))
      } catch {
        setError("photoMaker.error.decode")
        // Keep an already-loaded image; only clear the very first failure.
        if (!originalRef.current) {
          sourceRef.current = null
          setSource(null)
          setCrop(null)
          setFile(null)
        }
      } finally {
        setLoading(false)
        busyRef.current = false
      }
    },
    [commitSource]
  )

  const rotate = useCallback(
    (turns: 1 | -1) => {
      const current = sourceRef.current
      if (!current || busyRef.current) return

      const previousFrame: FrameSize = {
        width: current.width,
        height: current.height,
      }
      const next = rotateCanvas(current, turns)
      const nextFrame: FrameSize = { width: next.width, height: next.height }

      setCrop((active) =>
        active
          ? fitFrame(nextFrame, rotateCrop(active, turns, previousFrame), aspectRef.current)
          : fitFrame(nextFrame, null, aspectRef.current)
      )
      commitSource(next)
      setExportState((state) => ({ ...state, result: null }))
    },
    [commitSource]
  )

  const removeBackground = useCallback(async () => {
    const current = sourceRef.current
    if (!current || busyRef.current) return

    busyRef.current = true
    setError(null)
    progressRef.current = -1
    setRemoval({ active: true, progress: null })

    try {
      const input = await canvasToBlob(current, "image/png")
      const { removeBackground: runRemoval } = await import(
        "@imgly/background-removal"
      )
      const output = await runRemoval(input, {
        progress: (_key, value, total) => {
          if (total <= 0) return
          const next = value / total
          if (Math.abs(next - progressRef.current) < PROGRESS_EPSILON) return
          progressRef.current = next
          setRemoval({ active: true, progress: next })
        },
      })

      const next = await blobToCanvas(output)
      const frame: FrameSize = { width: next.width, height: next.height }
      setCrop((active) => fitFrame(frame, active, aspectRef.current))
      commitSource(next)
      setExportState((state) => ({ ...state, result: null }))
      setRemoval({ active: false, progress: null })
    } catch {
      setRemoval({ active: false, progress: null })
      setError("photoMaker.error.bgRemoval")
    } finally {
      busyRef.current = false
    }
  }, [commitSource])

  const resetImage = useCallback(() => {
    const original = originalRef.current
    if (!original || busyRef.current) return

    const next = cloneCanvas(original)
    const frame: FrameSize = { width: next.width, height: next.height }
    commitSource(next)
    setCrop(fitFrame(frame, null, aspectRef.current))
    setExportState({ active: false, result: null })
    setError(null)
  }, [commitSource])

  const clearImage = useCallback(() => {
    if (busyRef.current) return
    sourceRef.current = null
    originalRef.current = null
    setSource(null)
    setCrop(null)
    setFile(null)
    setLoading(false)
    setError(null)
    setRemoval({ active: false, progress: null })
    setExportState({ active: false, result: null })
  }, [])

  const resetCrop = useCallback(() => {
    const current = sourceRef.current
    if (!current || busyRef.current) return
    const frame: FrameSize = { width: current.width, height: current.height }
    setCrop(fitFrame(frame, null, aspectRef.current))
    clearExportResult()
  }, [clearExportResult])

  const updateCrop = useCallback((next: CropRect) => {
    if (busyRef.current) return
    setCrop(next)
    setExportState((state) => ({ ...state, result: null }))
  }, [])

  /** Re-shapes the crop when a preset changes the target ratio. */
  const applyAspect = useCallback((ratio: number | null) => {
    aspectRef.current = ratio
    setAspectState(ratio)

    const current = sourceRef.current
    if (!ratio || !current) return
    const frame: FrameSize = { width: current.width, height: current.height }
    setCrop((active) => fitFrame(frame, active, ratio))
  }, [])

  const exportImage = useCallback(
    async (
      size: ExportSize,
      format: ExportFormat
    ): Promise<ExportResult | null> => {
      const current = sourceRef.current
      if (!current || !crop || busyRef.current) return null

      busyRef.current = true
      setError(null)
      setExportState({ active: true, result: null })

      try {
        const composed = composeCrop({
          source: current,
          crop,
          background,
          size,
          format,
        })
        const encoded = await encodeForExport(composed, format, size.maxBytes)
        const result: ExportResult = {
          blob: encoded.blob,
          width: size.width,
          height: size.height,
          format,
          quality: encoded.quality,
          bytes: encoded.blob.size,
          targetBytes: size.maxBytes,
          meetsTarget:
            size.maxBytes === null ? null : encoded.blob.size < size.maxBytes,
        }
        setExportState({ active: false, result })
        return result
      } catch {
        setExportState({ active: false, result: null })
        setError("photoMaker.error.export")
        return null
      } finally {
        busyRef.current = false
      }
    },
    [crop, background]
  )

  return {
    loading,
    error,
    source,
    crop,
    aspect,
    background,
    file,
    removal,
    exportState,
    loadFile,
    rotate,
    removeBackground,
    resetImage,
    clearImage,
    clearExportResult,
    resetCrop,
    updateCrop,
    applyAspect,
    setBackground,
    exportImage,
    dismissError: useCallback(() => setError(null), []),
  }
}

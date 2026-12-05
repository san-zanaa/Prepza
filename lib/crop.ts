/**
 * Crop geometry helpers.
 *
 * Every crop value is expressed in *source-image pixels* (the upright,
 * un-scaled working canvas) so the numbers stay stable no matter how large
 * the on-screen preview happens to be.
 */

export interface CropRect {
  x: number
  y: number
  width: number
  height: number
}

export interface FrameSize {
  width: number
  height: number
}

/** Handles are corners only — dragging an edge fights the preset ratio. */
export type CropHandle = "nw" | "ne" | "se" | "sw" | "move"

export const MIN_CROP_SIZE = 32

export function fullFrame(frame: FrameSize): CropRect {
  return { x: 0, y: 0, width: frame.width, height: frame.height }
}

export function clampCrop(rect: CropRect, frame: FrameSize): CropRect {
  const width = Math.min(Math.max(rect.width, MIN_CROP_SIZE), frame.width)
  const height = Math.min(Math.max(rect.height, MIN_CROP_SIZE), frame.height)
  return {
    x: Math.min(Math.max(rect.x, 0), Math.max(0, frame.width - width)),
    y: Math.min(Math.max(rect.y, 0), Math.max(0, frame.height - height)),
    width,
    height,
  }
}

/** Converts a source-pixel crop into percentages of the preview frame. */
export function cropToPercent(
  rect: CropRect,
  frame: FrameSize
): { left: number; top: number; width: number; height: number } {
  return {
    left: (rect.x / frame.width) * 100,
    top: (rect.y / frame.height) * 100,
    width: (rect.width / frame.width) * 100,
    height: (rect.height / frame.height) * 100,
  }
}

/**
 * Resizes or moves a crop rectangle.
 *
 * The corner opposite the dragged handle stays fixed, the rectangle never
 * leaves the frame, and when `aspect` is provided the ratio is preserved so
 * the exported image is never distorted.
 */
export function applyCropDrag(
  start: CropRect,
  handle: CropHandle,
  dx: number,
  dy: number,
  frame: FrameSize,
  aspect: number | null
): CropRect {
  if (handle === "move") {
    return clampCrop({ ...start, x: start.x + dx, y: start.y + dy }, frame)
  }

  const west = handle === "nw" || handle === "sw"
  const north = handle === "nw" || handle === "ne"
  const startRight = start.x + start.width
  const startBottom = start.y + start.height

  let width = Math.max(west ? start.width - dx : start.width + dx, MIN_CROP_SIZE)
  let height = Math.max(
    north ? start.height - dy : start.height + dy,
    MIN_CROP_SIZE
  )

  if (aspect === null) {
    const maxWidth = west ? startRight : frame.width - start.x
    const maxHeight = north ? startBottom : frame.height - start.y
    width = Math.min(width, maxWidth)
    height = Math.min(height, maxHeight)
    return {
      x: west ? startRight - width : start.x,
      y: north ? startBottom - height : start.y,
      width,
      height,
    }
  }

  // Grow along whichever axis the pointer travelled further on, then derive
  // the other axis so the rectangle keeps the requested ratio.
  if (Math.abs(width - start.width) >= Math.abs(height - start.height)) {
    height = width / aspect
  } else {
    width = height * aspect
  }
  width = Math.max(width, MIN_CROP_SIZE, MIN_CROP_SIZE * aspect)
  height = width / aspect

  // Shrink (never grow) if the new rectangle would leave the frame.
  const maxWidth = west ? startRight : frame.width - start.x
  const maxHeight = north ? startBottom : frame.height - start.y
  const scale = Math.min(1, maxWidth / width, maxHeight / height)
  if (scale < 1) {
    width *= scale
    height *= scale
  }

  return {
    x: west ? startRight - width : start.x,
    y: north ? startBottom - height : start.y,
    width,
    height,
  }
}

/** Re-fits a rectangle to a new ratio, keeping its centre where possible. */
export function fitCropToAspect(
  rect: CropRect,
  frame: FrameSize,
  aspect: number
): CropRect {
  let width = Math.min(rect.width, frame.width)
  let height = width / aspect

  if (height > frame.height) {
    height = frame.height
    width = height * aspect
  }
  if (width > frame.width) {
    width = frame.width
    height = width / aspect
  }

  const centreX = rect.x + rect.width / 2
  const centreY = rect.y + rect.height / 2

  return {
    x: Math.min(Math.max(centreX - width / 2, 0), frame.width - width),
    y: Math.min(Math.max(centreY - height / 2, 0), frame.height - height),
    width,
    height,
  }
}

/** Maps a crop rectangle through a 90° rotation of its frame. */
export function rotateCrop(
  rect: CropRect,
  turns: 1 | -1,
  frame: FrameSize
): CropRect {
  if (turns === 1) {
    return {
      x: frame.height - (rect.y + rect.height),
      y: rect.x,
      width: rect.height,
      height: rect.width,
    }
  }
  return {
    x: rect.y,
    y: frame.width - (rect.x + rect.width),
    width: rect.height,
    height: rect.width,
  }
}

/**
 * Builds the crop for a freshly sized frame: clamped to the frame and, when a
 * preset ratio is active, reshaped so the export is never distorted.
 */
export function fitFrame(
  frame: FrameSize,
  current: CropRect | null,
  aspect: number | null
): CropRect {
  const base = current ? clampCrop(current, frame) : fullFrame(frame)
  return aspect ? fitCropToAspect(base, frame, aspect) : base
}

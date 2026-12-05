/**
 * Canvas primitives shared by the document tools.
 *
 * Nothing here touches the network: images are decoded from local blobs and
 * drawn with the browser's own Canvas API.
 */

export interface Size {
  width: number
  height: number
}

export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  return canvas
}

export function get2dContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext("2d")
  if (!context) {
    throw new Error("Canvas 2D drawing is not supported in this browser.")
  }
  return context
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("The image could not be decoded."))
    image.src = src
  })
}

/** Decodes a local blob into a canvas at the image's natural size. */
export async function blobToCanvas(blob: Blob): Promise<HTMLCanvasElement> {
  const objectUrl = URL.createObjectURL(blob)
  try {
    const image = await loadImage(objectUrl)
    const canvas = createCanvas(image.naturalWidth, image.naturalHeight)
    get2dContext(canvas).drawImage(image, 0, 0)
    return canvas
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export function cloneCanvas(source: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = createCanvas(source.width, source.height)
  get2dContext(canvas).drawImage(source, 0, 0)
  return canvas
}

/** Rotates a canvas by a quarter turn, swapping width and height. */
export function rotateCanvas(
  source: HTMLCanvasElement,
  turns: 1 | -1
): HTMLCanvasElement {
  const canvas = createCanvas(source.height, source.width)
  const context = get2dContext(canvas)
  context.save()
  context.translate(canvas.width / 2, canvas.height / 2)
  context.rotate((turns * Math.PI) / 2)
  context.drawImage(source, -source.width / 2, -source.height / 2)
  context.restore()
  return canvas
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("The browser could not encode this image."))
    }, type, quality)
  })
}

/** Scales `source` to fit inside `available` without cropping anything. */
export function fitWithin(source: Size, available: Size): Size {
  if (source.width <= 0 || source.height <= 0 || available.width <= 0 || available.height <= 0) {
    return { width: 1, height: 1 }
  }
  const scale = Math.min(
    available.width / source.width,
    available.height / source.height
  )
  return {
    width: Math.max(1, Math.round(source.width * scale)),
    height: Math.max(1, Math.round(source.height * scale)),
  }
}

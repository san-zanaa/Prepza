import { MAX_CV_PHOTO_LENGTH } from "@/lib/cv-builder"
import { createCanvas, fitWithin, get2dContext } from "@/lib/image-processing"

export async function readCvPhoto(file: File) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    !file.size ||
    file.size > 5 * 1024 * 1024
  ) {
    throw new Error("Unsupported image")
  }
  const source = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = source
    await image.decode()
    const original = { width: image.naturalWidth, height: image.naturalHeight }
    if (
      !original.width ||
      !original.height ||
      original.width * original.height > 16_000_000
    )
      throw new Error("Image dimensions exceed the limit")
    const size = fitWithin(original, {
      width: Math.min(280, original.width),
      height: Math.min(280, original.height),
    })
    const canvas = createCanvas(size.width, size.height)
    const context = get2dContext(canvas)
    context.fillStyle = "#fff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.82, 0.65, 0.46, 0.28]) {
      const photo = canvas.toDataURL("image/jpeg", quality)
      if (
        photo.startsWith("data:image/jpeg;base64,") &&
        photo.length <= MAX_CV_PHOTO_LENGTH
      )
        return photo
    }
    throw new Error("Image could not be compressed")
  } finally {
    URL.revokeObjectURL(source)
  }
}

import { mediaClient } from "@/lib/social-client"

const LONGEST_SIDE = 1600
/** Side and quality of the copy that goes to our server for cutting. */
const SENT = {
  side: 1200,
  quality: 0.94,
  fallbackQuality: 0.84,
  maxBytes: 950 * 1024,
} as const

/** A photo on this device, ready to crop: pixels to draw and a page address. */
export type OpenPhoto = {
  readonly source: ImageBitmap
  readonly url: string
  /** The same photo without its background, or null when that failed. */
  readonly cut: Promise<ImageBitmap | null>
}

/** Our server cuts the photo and keeps no copy. */
async function cutOut(source: ImageBitmap) {
  try {
    const scale = Math.min(1, SENT.side / Math.max(source.width, source.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(source.width * scale)
    canvas.height = Math.round(source.height * scale)
    const pen = canvas.getContext("2d")
    if (!pen) return null
    pen.imageSmoothingQuality = "high"
    pen.drawImage(source, 0, 0, canvas.width, canvas.height)
    const toJpeg = (quality: number) =>
      new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      )
    let photo = await toJpeg(SENT.quality)
    if (photo && photo.size > SENT.maxBytes) {
      photo = await toJpeg(SENT.fallbackQuality)
    }
    return (
      photo && (await createImageBitmap(await mediaClient.cutOutPerson(photo)))
    )
  } catch {
    return null
  }
}

async function open(photo: Blob): Promise<OpenPhoto> {
  const full = await createImageBitmap(photo)
  const scale = Math.min(1, LONGEST_SIDE / Math.max(full.width, full.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(full.width * scale)
  canvas.height = Math.round(full.height * scale)
  const pen = canvas.getContext("2d")
  if (!pen) throw new Error("No canvas")
  pen.imageSmoothingQuality = "high"
  pen.drawImage(full, 0, 0, canvas.width, canvas.height)
  full.close()
  const source = await createImageBitmap(canvas)
  const small = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.9),
  )
  if (!small) throw new Error("No picture")
  return { source, url: URL.createObjectURL(small), cut: cutOut(source) }
}

export const openPhotoFile = (file: File) => open(file)

/** Google hands out a 96 px photo unless a larger one is named. */
const largerGooglePhoto = (url: string) =>
  url.includes("googleusercontent.com/")
    ? url.replace(/=s\d+(-c)?$/, "=s640-c")
    : url

export async function openAccountPhoto(url: string) {
  const image = new Image()
  image.crossOrigin = "anonymous"
  image.referrerPolicy = "no-referrer"
  image.src = largerGooglePhoto(url)
  await image.decode()
  const canvas = document.createElement("canvas")
  // A drawing without its own size still becomes a clear picture.
  const side = Math.max(image.naturalWidth, 640)
  canvas.width = side
  canvas.height = (side * image.naturalHeight) / image.naturalWidth
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  )
  if (!blob) throw new Error("No picture")
  return open(blob)
}

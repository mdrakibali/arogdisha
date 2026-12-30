const LONG_SIDE = 1600
const SMALL_ENOUGH = 400 * 1024

const encode = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82))

/**
 * A camera photo is many times larger than any page shows, so it is made
 * smaller before it is sent. Throws when the browser cannot open the file.
 */
export async function shrinkPhoto(file: File): Promise<File> {
  if (file.type === "image/svg+xml") return file
  const picture = await createImageBitmap(file)
  const scale = Math.min(1, LONG_SIDE / Math.max(picture.width, picture.height))
  if (scale === 1 && file.size <= SMALL_ENOUGH) {
    picture.close()
    return file
  }
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(picture.width * scale)
  canvas.height = Math.round(picture.height * scale)
  const context = canvas.getContext("2d")
  context?.drawImage(picture, 0, 0, canvas.width, canvas.height)
  picture.close()
  if (!context) return file

  // A browser that cannot write WebP answers with a PNG, which is larger.
  let blob = await encode(canvas, "image/webp")
  if (blob?.type !== "image/webp") blob = await encode(canvas, "image/jpeg")
  if (!blob || blob.size >= file.size) return file
  const ending = blob.type === "image/webp" ? "webp" : "jpg"
  return new File([blob], file.name.replace(/\.[^.]*$/, "") + `.${ending}`, {
    type: blob.type,
  })
}

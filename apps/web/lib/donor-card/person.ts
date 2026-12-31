import type { CardArea } from "@/types/donor-card.type"
import { sheet } from "./figure"

const SCAN_SIDE = 240
const SOLID = 60
/** Less than this share of the chosen part is not a person. */
const LEAST = 0.04
/** Share of the width over which a cut-off shoulder fades. */
const FADE = 0.06
/** Remove faint background haze and solidify semi-transparent foreground. */
const ALPHA_LOW = 28
const ALPHA_HIGH = 200

export type Alpha = {
  readonly data: Uint8ClampedArray
  readonly width: number
  readonly height: number
}

/**
 * Hardens a soft segmentation matte so the card background never bleeds through
 * the person's face or clothes while keeping hair and shoulder edges smooth.
 */
export function cleanAlpha(data: Uint8ClampedArray) {
  const span = ALPHA_HIGH - ALPHA_LOW
  for (let i = 3; i < data.length; i += 4) {
    const a = data[i] ?? 0
    if (a <= ALPHA_LOW) {
      data[i] = 0
    } else if (a >= ALPHA_HIGH) {
      data[i] = 255
    } else {
      const t = (a - ALPHA_LOW) / span
      // Smoothstep keeps edges anti-aliased without misty halo bleed.
      data[i] = Math.round(t * t * (3 - 2 * t) * 255)
    }
  }
}

/** The box around everything solid, or null when almost nothing is left. */
export function solidBox({ data, width, height }: Alpha): CardArea | null {
  let [left, right, top, bottom, count] = [width, -1, height, -1, 0]
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if ((data[(y * width + x) * 4 + 3] ?? 0) < SOLID) continue
      count++
      if (x < left) left = x
      if (x > right) right = x
      if (y < top) top = y
      bottom = y
    }
  }
  if (count < width * height * LEAST) return null
  return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 }
}

/**
 * The person inside the part the donor chose, trimmed. Uses the original
 * full-resolution photo RGB pixels masked by the cleaned cutout alpha matte
 * so compression from segmentation never degrades skin or clothing quality.
 */
export async function trimPerson(
  cut: ImageBitmap,
  photo: ImageBitmap,
  chosen: CardArea,
) {
  const ratio = cut.width / photo.width
  const area = {
    x: chosen.x * ratio,
    y: chosen.y * ratio,
    width: chosen.width * ratio,
    height: chosen.height * ratio,
  }
  const scale = Math.min(1, SCAN_SIDE / Math.max(area.width, area.height))
  const small = sheet(area.width * scale, area.height * scale)
  const { width, height } = small.canvas
  small.pen.drawImage(
    cut,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    width,
    height,
  )
  const box = solidBox(small.pen.getImageData(0, 0, width, height))
  if (!box) return null

  const outWidth = Math.max(1, Math.round(box.width / (scale * ratio)))
  const outHeight = Math.max(1, Math.round(box.height / (scale * ratio)))
  const srcX = chosen.x + box.x / (scale * ratio)
  const srcY = chosen.y + box.y / (scale * ratio)
  const cutX = area.x + box.x / scale
  const cutY = area.y + box.y / scale
  const cutW = box.width / scale
  const cutH = box.height / scale

  // Build cleaned alpha matte from the cutout bitmap.
  const mask = sheet(outWidth, outHeight)
  mask.pen.drawImage(cut, cutX, cutY, cutW, cutH, 0, 0, outWidth, outHeight)
  const maskPixels = mask.pen.getImageData(0, 0, outWidth, outHeight)
  cleanAlpha(maskPixels.data)
  mask.pen.putImageData(maskPixels, 0, 0)

  // Draw crisp original RGB pixels, then apply the cleaned alpha matte.
  const { canvas, pen } = sheet(outWidth, outHeight)
  pen.drawImage(
    photo,
    srcX,
    srcY,
    outWidth,
    outHeight,
    0,
    0,
    outWidth,
    outHeight,
  )
  pen.globalCompositeOperation = "destination-in"
  pen.drawImage(mask.canvas, 0, 0)

  const wide = canvas.width * FADE
  for (const [touches, from, to] of [
    [box.x <= 1, 0, wide],
    [box.x + box.width >= width - 1, canvas.width, canvas.width - wide],
  ] as const) {
    if (!touches) continue
    pen.globalCompositeOperation = "destination-out"
    const fade = pen.createLinearGradient(from, 0, to, 0)
    fade.addColorStop(0, "#000000ff")
    fade.addColorStop(1, "#00000000")
    pen.fillStyle = fade
    pen.fillRect(Math.min(from, to), 0, wide, canvas.height)
  }
  return createImageBitmap(canvas)
}

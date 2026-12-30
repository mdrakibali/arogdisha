import type { CardArea } from "@/types/donor-card.type"
import { sheet } from "./figure"

const SCAN_SIDE = 240
const SOLID = 60
/** Less than this share of the chosen part is not a person. */
const LEAST = 0.04
/** Share of the width over which a cut-off shoulder fades. */
const FADE = 0.09

export type Alpha = {
  readonly data: Uint8ClampedArray
  readonly width: number
  readonly height: number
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
 * The person inside the part the donor chose, trimmed. Where the photo ends in
 * the middle of a shoulder, the shoulder fades, so no straight edge shows.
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

  const { canvas, pen } = sheet(box.width / scale, box.height / scale)
  pen.drawImage(
    cut,
    area.x + box.x / scale,
    area.y + box.y / scale,
    canvas.width,
    canvas.height,
    0,
    0,
    canvas.width,
    canvas.height,
  )
  const wide = canvas.width * FADE
  pen.globalCompositeOperation = "destination-out"
  for (const [touches, from, to] of [
    [box.x <= 1, 0, wide],
    [box.x + box.width >= width - 1, canvas.width, canvas.width - wide],
  ] as const) {
    if (!touches) continue
    const fade = pen.createLinearGradient(from, 0, to, 0)
    fade.addColorStop(0, "#000000ff")
    fade.addColorStop(1, "#00000000")
    pen.fillStyle = fade
    pen.fillRect(Math.min(from, to), 0, wide, canvas.height)
  }
  return createImageBitmap(canvas)
}

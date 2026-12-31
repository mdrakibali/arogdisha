import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardArea, CardPaint } from "@/types/donor-card.type"
import { clear, linear, mix, paintPage, radial, shades, site } from "./art"
import { archIn, fillLetters, groupDrop, mark, sheet, standIn } from "./figure"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  EDGE,
  WHITE,
  circle,
  factLine,
  groupText,
  photoIn,
  setLetters,
  write,
} from "./pen"

type Pen = CanvasRenderingContext2D

const MIDDLE = CARD_WIDTH / 2
const SUN = "#ffc42e"
const PAPER = "#fff3d6"

/** Printing dots that shrink away from the sun. */
function dots(pen: Pen, color: string) {
  pen.fillStyle = color
  for (let row = 0; row < 48; row++) {
    for (let column = 0; column < 42; column++) {
      const x = column * 27 + (row % 2) * 13.5
      const y = row * 23
      const far = Math.hypot(x - MIDDLE, y - 520)
      const size = 12 * (1 - (far - 380) / 420)
      if (far > 380 && size > 1) pen.fill(circle(x, y, Math.min(size, 12)))
    }
  }
}

/** The donor in ink, with the light of the poster on the face. */
function inked({ details, palette }: CardPaint, box: CardArea) {
  const { photo } = details
  const { canvas, pen } = sheet(box.width, box.height)
  if (!photo) return canvas
  const own = { x: 0, y: 0, width: box.width, height: box.height }
  if (photo.person) {
    const at = standIn(photo.person, own)
    pen.drawImage(photo.person, at.x, at.y, at.width, at.height)
  } else {
    const frame = { ...own, x: box.width * 0.14, width: box.width * 0.72 }
    photoIn(pen, photo, frame, archIn(frame))
  }
  const tint = (
    how: GlobalCompositeOperation,
    color: string | CanvasGradient,
  ) => {
    pen.globalCompositeOperation = how
    pen.fillStyle = color
    pen.fillRect(0, 0, box.width, box.height)
  }
  const mask = sheet(box.width, box.height)
  mask.pen.drawImage(canvas, 0, 0)
  tint("saturation", "#808080")
  tint("overlay", "#b4b4b4")
  tint(
    "multiply",
    linear(
      pen,
      [0, 0],
      [box.width, 0],
      [0, "#ffeabf"],
      [1, mix(palette.base, "#ffe2c4", 0.74)],
    ),
  )
  // Keep natural skin tones crisp while preserving the warm poster tint.
  pen.globalCompositeOperation = "source-over"
  pen.globalAlpha = 0.6
  pen.drawImage(mask.canvas, 0, 0)
  pen.globalAlpha = 1
  // Blending also paints the empty part, so the shape is cut again.
  pen.globalCompositeOperation = "destination-in"
  pen.drawImage(mask.canvas, 0, 0)
  return canvas
}

/** A hand-painted film poster with the donor in the lead. */
export function cinemaCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep, night } = shades(palette)
  paintPage(
    pen,
    linear(pen, [0, 0], [0, 1250], [0, bright], [0.6, palette.base], [1, deep]),
  )
  dots(pen, clear(night, 0.42))
  pen.fillStyle = radial(
    pen,
    [MIDDLE, 520],
    420,
    [0, "#fff0b8"],
    [0.6, SUN],
    [1, "#ff9d1c"],
  )
  pen.fill(circle(MIDDLE, 520, 404))

  const box = { x: 60, y: 130, width: 960, height: 820 }
  if (details.photo) {
    pen.save()
    pen.shadowColor = clear(night, 0.75)
    pen.shadowBlur = 46
    pen.drawImage(inked(paint, box), box.x, box.y)
    pen.restore()
  } else
    fillLetters(
      pen,
      groupText(details),
      { x: 230, y: 330, width: 620, height: 360 },
      palette.base,
    )
  pen.fillStyle = linear(
    pen,
    [0, 700],
    [0, 1060],
    [0, clear(night, 0)],
    [1, night],
  )
  pen.fillRect(0, 700, CARD_WIDTH, 650)
  mark(paint, EDGE - 14, 46, 250, WHITE)
  site(pen, CARD_WIDTH - EDGE, 104, WHITE, "right")
  if (details.photo) groupDrop(paint, 900, 470, 108, WHITE, palette.base)

  // The title leaves the poster at an angle.
  pen.save()
  pen.translate(MIDDLE, 1016)
  pen.rotate(-0.075)
  setLetters(pen, CARD_TITLES.cinema, {
    size: 290,
    align: "center",
    fit: 960,
  })
  pen.lineJoin = "round"
  pen.lineWidth = 26
  for (let step = 24; step >= 0; step -= 2) {
    pen.strokeStyle = step ? mix(palette.base, "#000000", 0.25) : palette.base
    pen.strokeText(CARD_TITLES.cinema, -step * 0.7, step)
  }
  pen.fillStyle = linear(
    pen,
    [0, -170],
    [0, 30],
    [0, WHITE],
    [0.45, "#ffe27a"],
    [1, SUN],
  )
  pen.fillText(CARD_TITLES.cinema, 0, 0)
  pen.restore()

  const centred = { align: "center", fit: 900 } as const
  const under = factLine(details)
  write(pen, details.name ? "শ্রেষ্ঠাংশে" : "", MIDDLE, 1132, {
    ...centred,
    size: 40,
    weight: 500,
    color: SUN,
  })
  write(pen, details.name, MIDDLE, 1226, {
    ...centred,
    size: 94,
    color: PAPER,
  })
  write(pen, under, MIDDLE, 1296, {
    ...centred,
    size: 42,
    weight: 500,
    color: PAPER,
  })
  pen.fillStyle = SUN
  pen.fillRect(0, CARD_HEIGHT - 14, CARD_WIDTH, 14)
}

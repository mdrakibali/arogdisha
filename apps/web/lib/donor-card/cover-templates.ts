import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import {
  CREAM,
  brand,
  clear,
  fillPath,
  linear,
  paintPage,
  pictureIn,
  shades,
  site,
} from "./art"
import {
  CARD_WIDTH,
  EDGE,
  INNER_WIDTH,
  WHITE,
  circle,
  factLine,
  fillBox,
  groupText,
  timesText,
  write,
} from "./pen"

const MIDDLE = CARD_WIDTH / 2

/** A heartbeat that runs through the photo. */
export function pulseCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep } = shades(palette)
  paintPage(pen, WHITE)
  fillPath(
    pen,
    "M0 0 L1080 0 L1080 560 C860 700 620 640 420 610 C240 584 100 620 0 690 Z",
    linear(
      pen,
      [0, 0],
      [1080, 640],
      [0, bright],
      [0.5, palette.base],
      [1, deep],
    ),
  )
  fillPath(
    pen,
    "M0 690 C100 620 240 584 420 610 C620 640 860 700 1080 560 L1080 620 C860 760 620 690 420 654 C240 626 100 660 0 740 Z",
    clear(palette.base, 0.25),
  )
  brand(paint, EDGE, 60, WHITE)
  write(pen, groupText(details), CARD_WIDTH - EDGE, 200, {
    size: 200,
    color: WHITE,
    align: "right",
    fit: 400,
  })
  pen.save()
  pen.strokeStyle = CREAM
  pen.lineWidth = 12
  pen.lineJoin = "round"
  pen.lineCap = "round"
  pen.stroke(
    new Path2D(
      "M0 500 H96 L124 452 L156 566 L196 372 L232 540 L256 500 H824 L852 452 L884 566 L924 372 L960 540 L984 500 H1080",
    ),
  )
  pen.restore()
  pen.save()
  pen.shadowColor = clear(deep, 0.45)
  pen.shadowBlur = 50
  pen.shadowOffsetY = 16
  pen.fillStyle = WHITE
  pen.fill(circle(MIDDLE, 520, 286))
  pen.restore()
  pictureIn(
    paint,
    { x: MIDDLE - 266, y: 254, width: 532, height: 532 },
    circle(MIDDLE, 520, 266),
  )
  const centred = { align: "center", fit: INNER_WIDTH } as const
  write(pen, CARD_TITLES.pulse, MIDDLE, 962, {
    ...centred,
    size: 136,
    color: linear(pen, [240, 0], [840, 0], [0, bright], [1, deep]),
  })
  write(pen, details.name, MIDDLE, 1080, {
    ...centred,
    size: 84,
    color: palette.ink,
  })
  write(pen, factLine(details), MIDDLE, 1156, {
    ...centred,
    size: 46,
    color: palette.ink,
    weight: 500,
  })
  fillBox(pen, palette.base, { x: 0, y: 1230, width: CARD_WIDTH, height: 120 })
  site(pen, MIDDLE, 1304, WHITE, "center")
}

/** A magazine cover with the donor on it. */
export function coverCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep } = shades(palette)
  paintPage(pen, WHITE)
  write(pen, CARD_TITLES.cover, MIDDLE, 268, {
    size: 300,
    color: linear(
      pen,
      [72, 0],
      [1008, 0],
      [0, deep],
      [0.5, palette.base],
      [1, bright],
    ),
    align: "center",
    fit: 980,
  })
  const picture = { x: 48, y: 306, width: 984, height: 720 }
  const frame = new Path2D()
  frame.roundRect(picture.x, picture.y, picture.width, picture.height, 24)
  pictureIn(paint, picture, frame)

  const times = timesText(details)
  const seal = { x: 868, y: 1010 }
  pen.save()
  pen.shadowColor = clear(deep, 0.4)
  pen.shadowBlur = 40
  pen.shadowOffsetY = 12
  pen.fillStyle = linear(pen, [720, 850], [1010, 1170], [0, bright], [1, deep])
  pen.beginPath()
  // A sticker with sixteen soft points.
  for (let step = 0; step <= 64; step += 1) {
    const turn = (step / 64) * Math.PI * 2
    const radius = 158 + Math.cos(turn * 16) * 8
    pen.lineTo(
      seal.x + Math.cos(turn) * radius,
      seal.y + Math.sin(turn) * radius,
    )
  }
  pen.closePath()
  pen.fill()
  pen.restore()
  write(pen, groupText(details), seal.x, seal.y + (times ? 26 : 46), {
    size: 140,
    color: WHITE,
    align: "center",
    fit: 230,
  })
  write(pen, times, seal.x, seal.y + 96, {
    size: 58,
    color: CREAM,
    align: "center",
  })
  write(pen, details.name, 56, 1134, {
    size: 96,
    color: palette.ink,
    fit: 630,
  })
  write(pen, factLine(details), 56, 1202, {
    size: 42,
    color: palette.ink,
    weight: 500,
    fit: details.name ? 660 : 620,
  })
  fillBox(pen, palette.soft, { x: 0, y: 1232, width: CARD_WIDTH, height: 118 })
  brand(paint, 40, 1232, palette.base)
  site(pen, CARD_WIDTH - 56, 1306, palette.base, "right")
}

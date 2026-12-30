import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import { clear, linear, mix, paintPage, radial, shades, site } from "./art"
import { fillLetters, mark, standIn } from "./figure"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  EDGE,
  INNER_WIDTH,
  WHITE,
  circle,
  drop,
  factLine,
  groupText,
  photoIn,
  write,
} from "./pen"

const MIDDLE = CARD_WIDTH / 2
const TOP = 96
const RADIUS = 356
const CENTRE = TOP + RADIUS * 1.62

/** The donor rises out of one large drop. */
export function dropletCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { photo } = details
  const { bright, deep } = shades(palette)
  const warm = mix(bright, "#ff9a3d", 0.55)
  paintPage(
    pen,
    linear(pen, [0, 0], [1080, 1350], [0, WHITE], [1, palette.soft]),
  )
  // Ripples where the drop lands.
  pen.strokeStyle = clear(palette.base, 0.16)
  for (const [across, width] of [
    [470, 5],
    [590, 4],
    [720, 3],
  ] as const) {
    pen.lineWidth = width
    pen.beginPath()
    pen.ellipse(MIDDLE, 1010, across, across * 0.17, 0, 0, Math.PI * 2)
    pen.stroke()
  }
  const body = drop(MIDDLE, TOP, RADIUS)
  pen.save()
  pen.shadowColor = clear(deep, 0.4)
  pen.shadowBlur = 70
  pen.shadowOffsetY = 34
  pen.fillStyle = linear(
    pen,
    [260, 200],
    [820, 1020],
    [0, warm],
    [0.45, bright],
    [1, palette.base],
  )
  pen.fill(body)
  pen.restore()
  pen.save()
  pen.clip(body)
  pen.fillStyle = radial(
    pen,
    [400, 480],
    420,
    [0, clear(WHITE, 0.4)],
    [1, clear(WHITE, 0)],
  )
  pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  pen.restore()

  if (photo?.person) {
    // Free above the middle, inside the drop below it.
    const room = new Path2D()
    room.moveTo(0, 0)
    room.lineTo(CARD_WIDTH, 0)
    room.lineTo(CARD_WIDTH, CENTRE)
    room.arc(MIDDLE, CENTRE, RADIUS, 0, Math.PI)
    room.lineTo(0, CENTRE)
    const at = standIn(photo.person, {
      x: 130,
      y: 250,
      width: 820,
      height: CENTRE + RADIUS - 250,
    })
    pen.save()
    pen.clip(room)
    pen.shadowColor = clear(deep, 0.5)
    pen.shadowBlur = 40
    pen.drawImage(photo.person, at.x, at.y, at.width, at.height)
    pen.restore()
  } else if (photo) {
    const inner = circle(MIDDLE, CENTRE, RADIUS - 26)
    photoIn(
      pen,
      photo,
      {
        x: MIDDLE - RADIUS,
        y: CENTRE - RADIUS,
        width: RADIUS * 2,
        height: RADIUS * 2,
      },
      inner,
    )
  } else
    fillLetters(
      pen,
      groupText(details),
      { x: MIDDLE - 250, y: CENTRE - 160, width: 500, height: 300 },
      WHITE,
    )
  if (photo) {
    pen.save()
    pen.shadowColor = clear(deep, 0.35)
    pen.shadowBlur = 30
    pen.shadowOffsetY = 10
    pen.fillStyle = WHITE
    pen.fill(circle(872, 860, 122))
    pen.restore()
    fillLetters(
      pen,
      groupText(details),
      { x: 794, y: 812, width: 156, height: 96 },
      palette.base,
    )
  }
  mark(paint, EDGE - 14, 52, 250, palette.ink)
  site(pen, CARD_WIDTH - EDGE, 110, palette.ink, "right")

  const centred = { align: "center", fit: INNER_WIDTH } as const
  write(pen, CARD_TITLES.droplet, MIDDLE, 1166, {
    ...centred,
    size: 150,
    color: palette.base,
  })
  write(pen, details.name, MIDDLE, 1248, {
    ...centred,
    size: 74,
    color: palette.ink,
  })
  write(pen, factLine(details), MIDDLE, 1306, {
    ...centred,
    size: 42,
    weight: 500,
    color: palette.ink,
  })
}

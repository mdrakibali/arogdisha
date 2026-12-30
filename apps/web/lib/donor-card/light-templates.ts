import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import {
  CREAM,
  brand,
  clear,
  glossyDrop,
  linear,
  mix,
  paintPage,
  pictureIn,
  radial,
  shades,
  site,
} from "./art"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  EDGE,
  INNER_WIDTH,
  WHITE,
  circle,
  factLine,
  fillBox,
  groupText,
  photoIn,
  write,
} from "./pen"

const MIDDLE = CARD_WIDTH / 2
const PAGE = { x: 0, y: 0, width: CARD_WIDTH, height: CARD_HEIGHT }

/** Night lights behind a sheet of glass. */
export function glowCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, night } = shades(palette)
  const light = mix(bright, "#ffb45e", 0.35)
  paintPage(pen, night)
  for (const [x, y, radius, color] of [
    [140, 180, 620, bright],
    [1000, 520, 640, palette.base],
    [220, 1240, 620, palette.base],
    [980, 1260, 460, light],
  ] as const) {
    pen.fillStyle = radial(
      pen,
      [x, y],
      radius,
      [0, clear(color, 0.85)],
      [1, clear(color, 0)],
    )
    pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  }
  const glass = { x: EDGE, y: 330, width: INNER_WIDTH, height: 800 }
  fillBox(pen, clear(night, 0.42), glass, 64)
  pen.strokeStyle = linear(
    pen,
    [EDGE, 330],
    [1008, 1130],
    [0, clear(WHITE, 0.75)],
    [0.5, clear(WHITE, 0.12)],
    [1, clear(WHITE, 0.5)],
  )
  pen.lineWidth = 4
  pen.beginPath()
  pen.roundRect(glass.x, glass.y, glass.width, glass.height, 64)
  pen.stroke()

  pen.fillStyle = linear(pen, [320, 90], [760, 560], [0, CREAM], [1, light])
  pen.fill(circle(MIDDLE, 318, 246))
  pictureIn(
    paint,
    { x: MIDDLE - 232, y: 86, width: 464, height: 464 },
    circle(MIDDLE, 318, 232),
  )
  const centred = { align: "center", fit: 840 } as const
  write(pen, CARD_TITLES.glow, MIDDLE, 680, {
    ...centred,
    size: 122,
    color: WHITE,
  })
  write(pen, groupText(details), MIDDLE, 890, {
    ...centred,
    size: 230,
    color: linear(pen, [0, 710], [0, 900], [0, CREAM], [1, light]),
  })
  write(pen, details.name, MIDDLE, 1004, { ...centred, size: 80, color: WHITE })
  write(pen, factLine(details), MIDDLE, 1078, {
    ...centred,
    size: 44,
    color: CREAM,
    weight: 500,
  })
  brand(paint, MIDDLE - 168, 1168, CREAM)
  site(pen, MIDDLE, 1330, CREAM, "center")
}

/** The whole photo in one colour, like a printed poster. */
export function duotoneCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep, night } = shades(palette)
  if (details.photo) {
    paintPage(pen, bright)
    pen.save()
    pen.globalCompositeOperation = "luminosity"
    photoIn(pen, details.photo, PAGE)
    pen.globalCompositeOperation = "multiply"
    paintPage(pen, mix(bright, WHITE, 0.45))
    pen.restore()
  } else {
    paintPage(
      pen,
      radial(
        pen,
        [MIDDLE, 480],
        900,
        [0, bright],
        [0.6, palette.base],
        [1, deep],
      ),
    )
    for (const [x, y, size] of [
      [150, 420, 130],
      [930, 330, 90],
      [900, 720, 150],
      [210, 760, 70],
    ] as const) {
      pen.fillStyle = radial(
        pen,
        [x, y],
        size,
        [0, clear(WHITE, 0.02)],
        [0.75, clear(WHITE, 0.16)],
        [1, clear(WHITE, 0.05)],
      )
      pen.fill(circle(x, y, size))
    }
    glossyDrop(pen, palette, MIDDLE, 210, 220)
  }
  pen.fillStyle = linear(
    pen,
    [0, 560],
    [0, 1200],
    [0, clear(night, 0)],
    [0.7, clear(night, 0.82)],
    [1, clear(night, 0.96)],
  )
  pen.fillRect(0, 560, CARD_WIDTH, 790)

  brand(paint, EDGE, 72, CREAM)
  write(pen, groupText(details), CARD_WIDTH - EDGE, 206, {
    size: 190,
    color: CREAM,
    align: "right",
    fit: 380,
  })
  write(pen, CARD_TITLES.duotone, EDGE, 1020, {
    size: 176,
    color: WHITE,
    fit: INNER_WIDTH,
  })
  fillBox(pen, bright, { x: EDGE, y: 1060, width: 180, height: 10 }, 5)
  write(pen, details.name, EDGE, 1168, {
    size: 84,
    color: CREAM,
    fit: INNER_WIDTH,
  })
  write(pen, factLine(details), EDGE, 1238, {
    size: 46,
    color: WHITE,
    weight: 500,
    fit: INNER_WIDTH,
  })
  site(pen, EDGE, 1308, CREAM)
}

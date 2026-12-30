import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import { clear, linear, mix, paintPage, radial, shades, site } from "./art"
import { figure, fillLetters, groupDrop, mark } from "./figure"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  EDGE,
  INNER_WIDTH,
  WHITE,
  drop,
  factLine,
  groupText,
  write,
} from "./pen"

const MIDDLE = CARD_WIDTH / 2

/** One light on the donor, the word behind them. */
export function stageCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep, night } = shades(palette)
  paintPage(
    pen,
    radial(
      pen,
      [MIDDLE, 600],
      960,
      [0, bright],
      [0.5, palette.base],
      [1, deep],
    ),
  )
  // Beams from above.
  for (const [left, right, light] of [
    [-260, 120, 0.1],
    [300, 780, 0.12],
    [960, 1340, 0.1],
  ] as const) {
    pen.fillStyle = linear(
      pen,
      [0, 0],
      [0, 1100],
      [0, clear(WHITE, light)],
      [1, clear(WHITE, 0)],
    )
    pen.beginPath()
    pen.moveTo(MIDDLE - 40 + (left - MIDDLE) * 0.2, 0)
    pen.lineTo(MIDDLE + 40 + (right - MIDDLE) * 0.2, 0)
    pen.lineTo(right, 1100)
    pen.lineTo(left, 1100)
    pen.fill()
  }
  mark(paint, EDGE - 14, 52, 270, WHITE)
  site(pen, CARD_WIDTH - EDGE, 112, WHITE, "right")

  write(pen, CARD_TITLES.stage[0], EDGE - 8, 318, {
    size: 170,
    color: WHITE,
  })
  write(pen, CARD_TITLES.stage[1], MIDDLE, 560, {
    size: 330,
    fit: 1010,
    align: "center",
    color: linear(pen, [0, 330], [0, 640], [0, WHITE], [1, palette.soft]),
  })
  if (details.photo) {
    figure(
      paint,
      { x: 130, y: 470, width: 820, height: 890 },
      { shadow: clear(night, 0.7) },
    )
  }
  pen.fillStyle = linear(
    pen,
    [0, 860],
    [0, CARD_HEIGHT],
    [0, clear(night, 0)],
    [0.55, clear(night, 0.86)],
    [1, night],
  )
  pen.fillRect(0, 860, CARD_WIDTH, 490)
  if (details.photo) groupDrop(paint, 900, 640, 104, WHITE, palette.base)
  else
    fillLetters(
      pen,
      groupText(details),
      { x: 190, y: 670, width: 700, height: 350 },
      WHITE,
    )
  const under = factLine(details, "")
  write(pen, details.name, MIDDLE, under ? 1206 : 1250, {
    size: 112,
    color: WHITE,
    align: "center",
    fit: INNER_WIDTH,
  })
  write(pen, under, MIDDLE, 1286, {
    size: 46,
    weight: 500,
    color: palette.soft,
    align: "center",
    fit: INNER_WIDTH,
  })
}

/** The blood group as tall as the card, the donor in front of it. */
export function giantCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep } = shades(palette)
  paintPage(pen, linear(pen, [0, 0], [0, 1200], [0, WHITE], [1, palette.soft]))
  const photo = details.photo !== null
  fillLetters(
    pen,
    groupText(details),
    { x: 40, y: 196, width: 1000, height: photo ? 700 : 760 },
    linear(pen, [0, 180], [0, 940], [0, bright], [1, palette.base]),
  )
  mark(paint, EDGE - 14, 52, 270, palette.ink)
  write(pen, CARD_TITLES.giant, CARD_WIDTH - EDGE, 118, {
    size: 76,
    color: palette.ink,
    align: "right",
  })
  figure(
    paint,
    { x: 90, y: 330, width: 900, height: 790 },
    { shadow: clear(deep, 0.45) },
  )
  // The ground is a wave of the same colour.
  pen.fillStyle = linear(
    pen,
    [0, 1040],
    [1080, 1350],
    [0, palette.base],
    [1, deep],
  )
  pen.fill(
    new Path2D("M0 1096C240 1010 470 1050 640 1082S960 1110 1080 1040V1350H0Z"),
  )
  pen.fillStyle = clear(WHITE, 0.08)
  pen.fill(drop(960, 1080, 150))
  write(pen, details.name, EDGE, 1212, {
    size: 100,
    color: WHITE,
    fit: INNER_WIDTH,
  })
  write(pen, factLine(details), EDGE, 1284, {
    size: 44,
    weight: 500,
    color: mix(palette.soft, WHITE, 0.4),
    fit: 640,
  })
  site(pen, CARD_WIDTH - EDGE, 1284, WHITE, "right")
}

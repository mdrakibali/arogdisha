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
  circle,
  factLine,
  groupText,
  write,
} from "./pen"

const MIDDLE = CARD_WIDTH / 2

/** Bengali alpona radial vector petals behind the donor portrait. */
export function alponaCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep, night } = shades(palette)
  const cream = "#fff4d9"
  const gold = "#f4c96b"

  paintPage(
    pen,
    radial(
      pen,
      [MIDDLE, 560],
      980,
      [0, bright],
      [0.55, palette.base],
      [1, deep],
    ),
  )

  // Outer & inner geometric alpona rings.
  pen.save()
  pen.translate(MIDDLE, 580)
  for (const [count, radius, petal, color] of [
    [
      16,
      360,
      "M0 0C36 -70 36 -140 0 -190C-36 -140 -36 -70 0 0Z",
      clear(cream, 0.14),
    ],
    [
      12,
      275,
      "M0 0C28 -55 28 -115 0 -155C-28 -115 -28 -55 0 0Z",
      clear(gold, 0.22),
    ],
  ] as const) {
    pen.fillStyle = color
    for (let i = 0; i < count; i++) {
      pen.save()
      pen.rotate((Math.PI * 2 * i) / count)
      pen.translate(0, -radius * 0.42)
      pen.fill(new Path2D(petal))
      pen.restore()
    }
  }
  pen.strokeStyle = clear(cream, 0.45)
  pen.lineWidth = 4
  pen.beginPath()
  pen.arc(0, 0, 325, 0, Math.PI * 2)
  pen.stroke()
  pen.setLineDash([12, 12])
  pen.lineWidth = 3
  pen.beginPath()
  pen.arc(0, 0, 365, 0, Math.PI * 2)
  pen.stroke()
  pen.restore()

  mark(paint, EDGE - 14, 52, 255, cream)
  site(pen, CARD_WIDTH - EDGE, 110, cream, "right")
  write(pen, CARD_TITLES.alpona, MIDDLE, 256, {
    size: 102,
    align: "center",
    fit: INNER_WIDTH,
    color: cream,
  })

  if (details.photo) {
    figure(
      paint,
      { x: 145, y: 295, width: 790, height: 730 },
      { shadow: clear(night, 0.62) },
    )
    groupDrop(paint, 892, 368, 102, cream, palette.base)
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: 200, y: 410, width: 680, height: 370 },
      cream,
    )
  }

  // Ornamental bottom strip.
  const bar = linear(
    pen,
    [0, 1025],
    [0, CARD_HEIGHT],
    [0, clear(night, 0.72)],
    [1, night],
  )
  pen.fillStyle = bar
  pen.fillRect(0, 1025, CARD_WIDTH, CARD_HEIGHT - 1025)
  pen.strokeStyle = clear(gold, 0.75)
  pen.lineWidth = 4
  pen.beginPath()
  pen.moveTo(EDGE, 1055)
  pen.lineTo(CARD_WIDTH - EDGE, 1055)
  pen.stroke()

  write(pen, details.name || "গর্বিত রক্তদাতা", MIDDLE, 1172, {
    size: 98,
    align: "center",
    fit: INNER_WIDTH,
    color: WHITE,
  })
  write(pen, factLine(details, "মানবতার আলপনায় রক্তদান"), MIDDLE, 1256, {
    size: 42,
    weight: 500,
    align: "center",
    fit: INNER_WIDTH,
    color: gold,
  })
}

/** Dual-tone prism gradient with frosted glass frame & floating geometric rings. */
export function prismCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, night } = shades(palette)
  const teal = "#0ea5a4"
  const rose = mix(bright, "#f472b6", 0.45)

  paintPage(
    pen,
    linear(
      pen,
      [0, 0],
      [CARD_WIDTH, CARD_HEIGHT],
      [0, mix(palette.base, "#4f46e5", 0.35)],
      [0.48, palette.base],
      [1, mix(teal, night, 0.45)],
    ),
  )

  // Glowing prism bokeh spheres.
  for (const [x, y, r, color] of [
    [160, 250, 360, clear(rose, 0.52)],
    [930, 360, 340, clear(teal, 0.48)],
    [820, 1120, 420, clear(bright, 0.5)],
  ] as const) {
    pen.fillStyle = radial(pen, [x, y], r, [0, color], [1, clear(WHITE, 0)])
    pen.fill(circle(x, y, r))
  }

  // Diagonal geometric prism lines.
  pen.save()
  pen.strokeStyle = clear(WHITE, 0.16)
  pen.lineWidth = 3
  pen.beginPath()
  pen.moveTo(-40, 320)
  pen.lineTo(420, -40)
  pen.moveTo(640, CARD_HEIGHT + 40)
  pen.lineTo(CARD_WIDTH + 40, 740)
  pen.stroke()
  pen.restore()

  // Frosted glass main card container.
  const card = new Path2D()
  card.roundRect(64, 152, CARD_WIDTH - 128, 1106, 48)
  pen.save()
  pen.fillStyle = clear(WHITE, 0.13)
  pen.strokeStyle = clear(WHITE, 0.42)
  pen.lineWidth = 3
  pen.fill(card)
  pen.stroke(card)
  pen.restore()

  mark(paint, EDGE - 8, 52, 245, WHITE)
  site(pen, CARD_WIDTH - EDGE + 8, 110, clear(WHITE, 0.92), "right")

  write(pen, CARD_TITLES.prism, MIDDLE, 268, {
    size: 94,
    align: "center",
    fit: INNER_WIDTH - 80,
    color: WHITE,
  })

  if (details.photo) {
    pen.save()
    pen.clip(card)
    figure(
      paint,
      { x: 140, y: 310, width: 800, height: 700 },
      { shadow: clear(night, 0.5) },
    )
    pen.restore()
    groupDrop(paint, 868, 360, 96, WHITE, palette.base)
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: 200, y: 430, width: 680, height: 370 },
      WHITE,
    )
  }

  // Crisp bottom identity strip inside glass frame.
  const strip = new Path2D()
  strip.roundRect(108, 996, CARD_WIDTH - 216, 214, 34)
  pen.fillStyle = clear(night, 0.58)
  pen.fill(strip)

  write(pen, details.name || "স্বেচ্ছায় রক্তদাতা", MIDDLE, 1094, {
    size: 88,
    align: "center",
    fit: CARD_WIDTH - 270,
    color: WHITE,
  })
  write(pen, factLine(details, "রক্তের বন্ধনে একসাথে"), MIDDLE, 1166, {
    size: 40,
    weight: 500,
    align: "center",
    fit: CARD_WIDTH - 270,
    color: palette.soft,
  })
  site(pen, MIDDLE, 1312, clear(WHITE, 0.85), "center")
}

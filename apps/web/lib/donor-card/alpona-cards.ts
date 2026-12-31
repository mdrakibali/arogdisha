import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import {
  clear,
  fillPath,
  linear,
  mix,
  paintPage,
  radial,
  shades,
  site,
} from "./art"
import { figure, fillLetters, groupDrop, mark } from "./figure"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  EDGE,
  INNER_WIDTH,
  WHITE,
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

/** Diagonal split modern campaign poster with bold watermark & SVG shards. */
export function prismCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep } = shades(palette)
  const navy = "#0f172a"
  const coral = mix(bright, "#fb7185", 0.35)

  // Deep midnight base + sharp diagonal vibrant split.
  paintPage(pen, navy)
  fillPath(
    pen,
    "M0 0 L1080 0 L1080 390 L0 860 Z",
    linear(
      pen,
      [0, 0],
      [1080, 720],
      [0, coral],
      [0.55, palette.base],
      [1, deep],
    ),
  )
  // Secondary diagonal neon shard & wave accent.
  fillPath(
    pen,
    "M0 820 L1080 350 L1080 415 L0 890 Z",
    linear(pen, [0, 400], [1080, 800], [0, "#fde047"], [1, coral]),
  )
  fillPath(
    pen,
    "M0 1160 C280 1070 520 1230 820 1140 C940 1105 1020 1120 1080 1140 L1080 1350 L0 1350 Z",
    clear(WHITE, 0.06),
  )

  // Giant diagonal translucent blood group watermark.
  pen.save()
  pen.translate(220, 460)
  pen.rotate(-0.32)
  write(pen, groupText(details), 0, 0, {
    size: 460,
    color: clear(WHITE, 0.12),
    align: "center",
    fit: 620,
  })
  pen.restore()

  // Crisp SVG geometric chevron accents.
  pen.save()
  pen.strokeStyle = clear("#fde047", 0.65)
  pen.lineWidth = 6
  pen.lineCap = "round"
  pen.lineJoin = "round"
  pen.stroke(new Path2D("M72 955 L110 990 L72 1025"))
  pen.stroke(new Path2D("M108 955 L146 990 L108 1025"))
  pen.restore()

  mark(paint, EDGE - 14, 48, 240, WHITE)
  site(pen, CARD_WIDTH - EDGE, 102, WHITE, "right")

  // Portrait dynamically offset to the right so typography breathes on the left.
  if (details.photo) {
    figure(
      paint,
      { x: 350, y: 240, width: 730, height: 960 },
      { shadow: clear("#000000", 0.65) },
    )
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: 460, y: 420, width: 520, height: 340 },
      WHITE,
    )
  }

  // Left-aligned bold campaign typography stack.
  write(pen, "প্রাণ", EDGE, 360, { size: 126, color: "#fde047" })
  write(pen, "বাঁচাই", EDGE, 492, { size: 126, color: WHITE })
  write(pen, "রক্তে", EDGE, 624, { size: 126, color: WHITE })

  // Blood group pill with heart-drop SVG icon.
  const badge = new Path2D()
  badge.roundRect(EDGE, 690, 270, 118, 59)
  pen.fillStyle = WHITE
  pen.fill(badge)
  pen.save()
  pen.translate(EDGE + 56, 749)
  pen.fillStyle = palette.base
  pen.fill(
    new Path2D(
      "M0-30 C16-8 26 4 26 15 A26 26 0 1 1 -26 15 C-26 4 -16-8 0-30 Z",
    ),
  )
  pen.restore()
  write(pen, groupText(details), EDGE + 165, 777, {
    size: 80,
    align: "center",
    fit: 150,
    color: palette.base,
  })

  // Crisp left-aligned footer on midnight navy.
  pen.fillStyle = "#fde047"
  pen.fillRect(EDGE, 1084, 10, 186)
  write(pen, details.name || "গর্বিত রক্তদাতা", EDGE + 34, 1172, {
    size: 92,
    fit: INNER_WIDTH - 40,
    color: WHITE,
  })
  write(
    pen,
    factLine(details, "স্বেচ্ছায় রক্ত দিন, জীবন বাঁচান"),
    EDGE + 34,
    1248,
    {
      size: 42,
      weight: 500,
      fit: INNER_WIDTH - 40,
      color: "#cbd5e1",
    },
  )
  void deep
}

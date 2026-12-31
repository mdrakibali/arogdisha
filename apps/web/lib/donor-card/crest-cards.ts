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
  circle,
  drop,
  factLine,
  groupText,
  write,
} from "./pen"

const MIDDLE = CARD_WIDTH / 2

/** Prestige velvet & gold laurel emblem card. */
export function medalCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { deep, night } = shades(palette)
  const goldLight = "#ffe184"
  const gold = "#e5a93b"
  const goldGrad = linear(
    pen,
    [240, 200],
    [840, 940],
    [0, goldLight],
    [0.5, gold],
    [1, "#c4841c"],
  )

  paintPage(
    pen,
    radial(pen, [MIDDLE, 520], 960, [0, palette.base], [0.6, deep], [1, night]),
  )

  pen.save()
  pen.translate(MIDDLE, 590)
  pen.fillStyle = clear(goldLight, 0.06)
  for (let i = 0; i < 16; i++) {
    pen.rotate(Math.PI / 8)
    pen.beginPath()
    pen.moveTo(0, 0)
    pen.lineTo(-42, -720)
    pen.lineTo(42, -720)
    pen.closePath()
    pen.fill()
  }
  pen.restore()

  pen.strokeStyle = goldGrad
  pen.lineWidth = 6
  const outer = new Path2D()
  outer.roundRect(36, 36, CARD_WIDTH - 72, CARD_HEIGHT - 72, 42)
  pen.stroke(outer)
  pen.strokeStyle = clear(goldLight, 0.4)
  pen.lineWidth = 2
  const inner = new Path2D()
  inner.roundRect(54, 54, CARD_WIDTH - 108, CARD_HEIGHT - 108, 30)
  pen.stroke(inner)

  pen.save()
  pen.fillStyle = goldGrad
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 9; i++) {
      const angle = 0.25 + i * 0.22
      const rx = MIDDLE + side * Math.sin(angle) * 345
      const ry = 610 + Math.cos(angle) * 285
      pen.save()
      pen.translate(rx, ry)
      pen.rotate(side * (-angle * 0.8 + 0.35))
      pen.fill(new Path2D("M0 0C16 -12 34 -8 44 10C26 18 10 14 0 0Z"))
      pen.restore()
    }
  }
  pen.restore()

  mark(paint, MIDDLE - 125, 86, 250, goldLight)
  write(pen, CARD_TITLES.medal, MIDDLE, 268, {
    size: 92,
    align: "center",
    fit: INNER_WIDTH - 80,
    color: goldLight,
  })
  if (details.photo) {
    figure(
      paint,
      { x: 185, y: 310, width: 710, height: 660 },
      { shadow: clear(night, 0.7) },
    )
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: 260, y: 420, width: 560, height: 340 },
      goldLight,
    )
  }

  pen.save()
  pen.fillStyle = goldGrad
  const crest = new Path2D()
  crest.roundRect(MIDDLE - 115, 922, 230, 110, 55)
  pen.fill(crest)
  pen.restore()
  fillLetters(
    pen,
    groupText(details),
    { x: MIDDLE - 82, y: 940, width: 164, height: 74 },
    night,
  )
  write(pen, details.name || "সম্মানিত রক্তদাতা", MIDDLE, 1138, {
    size: 94,
    align: "center",
    fit: INNER_WIDTH - 100,
    color: WHITE,
  })
  write(pen, factLine(details, "মানবতার সেবায় রক্তদান"), MIDDLE, 1214, {
    size: 42,
    weight: 500,
    align: "center",
    fit: INNER_WIDTH - 100,
    color: goldLight,
  })
  site(pen, MIDDLE, 1272, clear(WHITE, 0.8), "center")
}

/** Sunrise-to-dusk gradient with ECG heartbeat pulse and horizon waves. */
export function horizonCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep } = shades(palette)
  const dawn = mix(bright, "#fbbf24", 0.52)

  paintPage(
    pen,
    linear(
      pen,
      [0, 0],
      [0, CARD_HEIGHT],
      [0, dawn],
      [0.42, bright],
      [0.72, palette.base],
      [1, deep],
    ),
  )
  pen.fillStyle = radial(
    pen,
    [MIDDLE, 560],
    460,
    [0, clear("#fff4cc", 0.9)],
    [0.5, clear("#ffd580", 0.45)],
    [1, clear("#ffd580", 0)],
  )
  pen.fill(circle(MIDDLE, 560, 460))

  pen.save()
  pen.strokeStyle = clear(WHITE, 0.55)
  pen.lineWidth = 7
  pen.lineCap = "round"
  pen.lineJoin = "round"
  pen.stroke(
    new Path2D(
      "M0 780H210L250 720L295 855L345 640L392 815L428 780H655L695 725L740 850L785 650L830 815L868 780H1080",
    ),
  )
  pen.restore()

  mark(paint, EDGE - 14, 52, 260, WHITE)
  site(pen, CARD_WIDTH - EDGE, 110, WHITE, "right")
  write(pen, CARD_TITLES.horizon, MIDDLE, 262, {
    size: 108,
    align: "center",
    fit: INNER_WIDTH,
    color: WHITE,
  })
  if (details.photo) {
    figure(
      paint,
      { x: 140, y: 310, width: 800, height: 730 },
      { shadow: clear(deep, 0.45) },
    )
    groupDrop(paint, 895, 375, 102, WHITE, palette.base)
  } else {
    pen.fillStyle = clear(WHITE, 0.2)
    pen.fill(drop(MIDDLE, 340, 220))
    fillLetters(
      pen,
      groupText(details),
      { x: 240, y: 540, width: 600, height: 280 },
      WHITE,
    )
  }

  fillPath(
    pen,
    "M0 1010C260 930 560 1080 820 970C950 915 1030 940 1080 960V1350H0Z",
    clear(WHITE, 0.16),
  )
  fillPath(
    pen,
    "M0 1070C280 1000 560 1120 840 1040C960 1005 1030 1020 1080 1030V1350H0Z",
    linear(
      pen,
      [0, 1020],
      [0, CARD_HEIGHT],
      [0, deep],
      [1, mix(deep, "#000000", 0.35)],
    ),
  )
  write(pen, details.name || "একজন রক্তদাতা", MIDDLE, 1192, {
    size: 98,
    align: "center",
    fit: INNER_WIDTH,
    color: WHITE,
  })
  write(pen, factLine(details, "আপনার রক্তে জাগুক নতুন ভোর"), MIDDLE, 1272, {
    size: 44,
    weight: 500,
    align: "center",
    fit: INNER_WIDTH,
    color: palette.soft,
  })
}

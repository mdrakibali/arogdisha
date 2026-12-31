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
  factLine,
  groupText,
  write,
} from "./pen"

const MIDDLE = CARD_WIDTH / 2

function drawSparkles(
  pen: CanvasRenderingContext2D,
  spots: readonly (readonly [number, number, number])[],
  color: string,
) {
  pen.save()
  pen.fillStyle = color
  for (const [cx, cy, s] of spots) {
    pen.save()
    pen.translate(cx, cy)
    pen.scale(s, s)
    pen.fill(
      new Path2D(
        "M0-14C1.5-4 4-1.5 14 0C4 1.5 1.5 4 0 14C-1.5 4 -4 1.5 -14 0C-4-1.5 -1.5-4 0-14Z",
      ),
    )
    pen.restore()
  }
  pen.restore()
}

/** Smooth silk ribbon gradients with glowing vector waves and frosted badge. */
export function ribbonCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep, night } = shades(palette)
  const warmGlow = mix(bright, "#ff7b54", 0.42)
  paintPage(
    pen,
    linear(
      pen,
      [0, 0],
      [CARD_WIDTH, CARD_HEIGHT],
      [0, deep],
      [0.45, palette.base],
      [1, night],
    ),
  )
  pen.fillStyle = radial(
    pen,
    [220, 260],
    540,
    [0, clear(warmGlow, 0.55)],
    [1, clear(warmGlow, 0)],
  )
  pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  pen.fillStyle = radial(
    pen,
    [920, 740],
    560,
    [0, clear(bright, 0.5)],
    [1, clear(bright, 0)],
  )
  pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  fillPath(
    pen,
    "M-40 540C220 350 480 680 780 470C920 370 1030 280 1120 320V600C960 540 820 710 560 760C300 810 120 620 -40 700Z",
    linear(
      pen,
      [0, 320],
      [CARD_WIDTH, 760],
      [0, clear(WHITE, 0.14)],
      [1, clear(warmGlow, 0.24)],
    ),
  )
  fillPath(
    pen,
    "M-40 760C240 610 540 880 860 660C980 578 1060 540 1120 560V840C900 780 680 1010 380 940C180 894 60 880 -40 940Z",
    clear(WHITE, 0.08),
  )
  drawSparkles(
    pen,
    [
      [150, 240, 1.3],
      [930, 210, 1.5],
      [880, 420, 0.9],
      [190, 620, 0.8],
    ],
    clear(WHITE, 0.72),
  )

  pen.save()
  pen.strokeStyle = clear(WHITE, 0.25)
  pen.lineWidth = 4
  pen.beginPath()
  pen.arc(MIDDLE, 640, 330, 0, Math.PI * 2)
  pen.stroke()
  pen.strokeStyle = clear(WHITE, 0.12)
  pen.lineWidth = 18
  pen.beginPath()
  pen.arc(MIDDLE, 640, 368, 0, Math.PI * 2)
  pen.stroke()
  pen.restore()

  mark(paint, EDGE - 14, 52, 260, WHITE)
  site(pen, CARD_WIDTH - EDGE, 110, clear(WHITE, 0.92), "right")
  write(pen, CARD_TITLES.ribbon, MIDDLE, 268, {
    size: 108,
    fit: INNER_WIDTH,
    align: "center",
    color: WHITE,
  })
  if (details.photo) {
    figure(
      paint,
      { x: 130, y: 310, width: 820, height: 740 },
      { shadow: clear(night, 0.55) },
    )
    groupDrop(paint, 890, 360, 100, WHITE, palette.base)
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: 200, y: 420, width: 680, height: 390 },
      WHITE,
    )
  }

  pen.save()
  pen.fillStyle = clear(night, 0.62)
  pen.strokeStyle = clear(WHITE, 0.28)
  pen.lineWidth = 2.5
  const panel = new Path2D()
  panel.roundRect(EDGE, 1030, INNER_WIDTH, 260, 38)
  pen.fill(panel)
  pen.stroke(panel)
  pen.restore()

  write(pen, details.name || "একজন রক্তদাতা", MIDDLE, 1148, {
    size: 92,
    align: "center",
    fit: INNER_WIDTH - 80,
    color: WHITE,
  })
  write(pen, factLine(details, "স্বেচ্ছায় রক্ত দিন, জীবন বাঁচান"), MIDDLE, 1228, {
    size: 42,
    weight: 500,
    align: "center",
    fit: INNER_WIDTH - 80,
    color: palette.soft,
  })
}

/** Multi-colour aurora mesh gradient with contour waves & luminous ring. */
export function auroraCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, night } = shades(palette)
  const accentA = mix(palette.base, "#2563eb", 0.45)
  const accentB = mix(bright, "#fb7185", 0.5)

  paintPage(pen, mix(night, "#0b1220", 0.55))
  for (const [at, radius, color] of [
    [[220, 300], 680, clear(accentB, 0.85)],
    [[880, 420], 660, clear(accentA, 0.8)],
    [[540, 1080], 680, clear(bright, 0.72)],
  ] as const) {
    pen.fillStyle = radial(pen, at, radius, [0, color], [1, clear(accentA, 0)])
    pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  }

  pen.save()
  pen.strokeStyle = clear(WHITE, 0.14)
  pen.lineWidth = 3
  for (let i = 0; i < 6; i++) {
    const y = 180 + i * 165
    pen.beginPath()
    pen.moveTo(-20, y)
    pen.bezierCurveTo(280, y - 90, 740, y + 110, CARD_WIDTH + 20, y - 40)
    pen.stroke()
  }
  pen.restore()

  pen.fillStyle = radial(
    pen,
    [MIDDLE, 640],
    340,
    [0, clear(WHITE, 0.24)],
    [0.65, clear(accentB, 0.18)],
    [1, clear(WHITE, 0)],
  )
  pen.fill(circle(MIDDLE, 640, 340))
  mark(paint, EDGE - 14, 52, 260, WHITE)
  site(pen, CARD_WIDTH - EDGE, 110, WHITE, "right")
  write(pen, CARD_TITLES.aurora, MIDDLE, 264, {
    size: 102,
    align: "center",
    fit: INNER_WIDTH,
    color: WHITE,
  })
  if (details.photo) {
    figure(
      paint,
      { x: 140, y: 310, width: 800, height: 740 },
      { shadow: clear("#000000", 0.55) },
    )
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: 180, y: 420, width: 720, height: 390 },
      WHITE,
    )
  }

  const footer = new Path2D()
  footer.roundRect(EDGE, 1050, INNER_WIDTH, 232, 116)
  pen.fillStyle = WHITE
  pen.fill(footer)
  const [badgeX, badgeY] = [EDGE + 116, 1166]
  pen.fillStyle = linear(
    pen,
    [badgeX - 88, badgeY - 88],
    [badgeX + 88, badgeY + 88],
    [0, bright],
    [1, palette.base],
  )
  pen.fill(circle(badgeX, badgeY, 88))
  fillLetters(
    pen,
    groupText(details),
    { x: badgeX - 66, y: badgeY - 48, width: 132, height: 96 },
    WHITE,
  )
  write(pen, details.name || "গর্বিত রক্তদাতা", EDGE + 236, 1152, {
    size: 76,
    fit: INNER_WIDTH - 280,
    color: palette.ink,
  })
  write(pen, factLine(details, "এক ফোঁটা রক্তে বাঁচে প্রাণ"), EDGE + 236, 1220, {
    size: 38,
    weight: 500,
    fit: INNER_WIDTH - 280,
    color: mix(palette.ink, WHITE, 0.25),
  })
}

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

/** Northern-lights aurora ribbon bands blending into liquid bottom wave. */
export function auroraCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep, night } = shades(palette)
  const cyan = "#22d3ee"
  const violet = "#8b5cf6"
  const rose = mix(bright, "#f472b6", 0.5)

  paintPage(pen, "#090d1f")

  // Sweeping northern-lights aurora gradient glows.
  for (const [at, radius, color] of [
    [[140, 260], 660, clear(cyan, 0.48)],
    [[940, 290], 620, clear(violet, 0.58)],
    [[540, 620], 620, clear(rose, 0.45)],
    [[260, 1080], 560, clear(palette.base, 0.55)],
  ] as const) {
    pen.fillStyle = radial(pen, at, radius, [0, color], [1, clear(night, 0)])
    pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  }

  // Flowing luminous aurora ribbon arcs.
  fillPath(
    pen,
    "M-40 310 C220 120 480 440 760 210 C920 80 1030 140 1120 170 L1120 340 C940 280 760 460 460 390 C220 335 80 430 -40 460 Z",
    linear(
      pen,
      [0, 140],
      [CARD_WIDTH, 420],
      [0, clear(cyan, 0.24)],
      [0.5, clear(rose, 0.2)],
      [1, clear(violet, 0.28)],
    ),
  )
  fillPath(
    pen,
    "M-40 620 C280 450 560 760 880 510 C980 435 1060 470 1120 490 L1120 670 C920 610 680 820 380 710 C180 640 60 700 -40 740 Z",
    linear(
      pen,
      [0, 460],
      [CARD_WIDTH, 760],
      [0, clear(violet, 0.2)],
      [0.5, clear(bright, 0.2)],
      [1, clear(cyan, 0.24)],
    ),
  )

  // Glowing dashed halo arc behind portrait.
  pen.save()
  pen.translate(MIDDLE, 610)
  pen.strokeStyle = clear(cyan, 0.35)
  pen.lineWidth = 3.5
  pen.setLineDash([14, 14])
  pen.beginPath()
  pen.arc(0, 0, 355, 0, Math.PI * 2)
  pen.stroke()
  pen.setLineDash([])
  pen.strokeStyle = clear(WHITE, 0.22)
  pen.lineWidth = 2
  pen.beginPath()
  pen.arc(0, 0, 315, 0, Math.PI * 2)
  pen.stroke()
  pen.restore()

  drawSparkles(
    pen,
    [
      [118, 220, 1.3],
      [964, 340, 1.4],
      [888, 690, 0.95],
      [172, 740, 1.1],
    ],
    clear(WHITE, 0.8),
  )

  mark(paint, EDGE - 14, 52, 245, WHITE)

  // Sleek top-right blood-group glass badge pill.
  const pill = new Path2D()
  pill.roundRect(CARD_WIDTH - EDGE - 188, 48, 188, 102, 51)
  pen.fillStyle = clear(WHITE, 0.16)
  pen.fill(pill)
  pen.strokeStyle = clear(cyan, 0.65)
  pen.lineWidth = 3
  pen.stroke(pill)
  fillLetters(
    pen,
    groupText(details),
    { x: CARD_WIDTH - EDGE - 156, y: 66, width: 124, height: 66 },
    WHITE,
  )

  // Staggered editorial headline.
  write(pen, CARD_TITLES.aurora, MIDDLE, 256, {
    size: 112,
    align: "center",
    fit: INNER_WIDTH,
    color: linear(pen, [220, 160], [860, 260], [0, WHITE], [1, "#bae6fd"]),
  })

  if (details.photo) {
    figure(
      paint,
      { x: 115, y: 295, width: 850, height: 785 },
      { shadow: clear("#000000", 0.62) },
    )
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: 180, y: 420, width: 720, height: 380 },
      WHITE,
    )
  }

  // Liquid double SVG wave seamlessly framing the bottom (no harsh white pill!).
  fillPath(
    pen,
    "M0 990 C280 890 560 1075 840 960 C960 910 1030 935 1080 950 L1080 1350 L0 1350 Z",
    linear(
      pen,
      [0, 920],
      [CARD_WIDTH, 1120],
      [0, clear(cyan, 0.35)],
      [0.5, clear(rose, 0.3)],
      [1, clear(violet, 0.35)],
    ),
  )
  fillPath(
    pen,
    "M0 1042 C280 952 540 1110 820 1018 C950 976 1020 992 1080 1005 L1080 1350 L0 1350 Z",
    linear(pen, [0, 1000], [0, CARD_HEIGHT], [0, "#10172f"], [1, deep]),
  )

  write(pen, details.name || "গর্বিত রক্তদাতা", MIDDLE, 1172, {
    size: 98,
    align: "center",
    fit: INNER_WIDTH,
    color: WHITE,
  })
  write(pen, factLine(details, "এক ফোঁটা রক্তে বাঁচে প্রাণ"), MIDDLE, 1246, {
    size: 42,
    weight: 500,
    align: "center",
    fit: INNER_WIDTH - 40,
    color: "#bae6fd",
  })
  site(pen, MIDDLE, 1310, clear(WHITE, 0.8), "center")
}

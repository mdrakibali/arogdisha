import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import { clear, linear, mix, radial, shades } from "./art"
import { figure, fillLetters, groupDrop } from "./figure"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  EDGE,
  INNER_WIDTH,
  WHITE,
  circle,
  drop,
  factLine,
  facts,
  fillBox,
  groupText,
  heart,
  photoIn,
  write,
  writeFacts,
} from "./pen"

const PAGE = { x: 0, y: 0, width: CARD_WIDTH, height: CARD_HEIGHT }

/** The photo, or the blood group, inside one large drop. */
export function dropCard({ pen, details, palette }: CardPaint) {
  fillBox(pen, palette.base, PAGE)
  pen.save()
  pen.globalAlpha = 0.07
  pen.fillStyle = WHITE
  pen.fill(drop(150, 330, 380))
  pen.restore()

  const hasFacts = facts(details).length > 0
  if (hasFacts) {
    pen.save()
    pen.globalAlpha = 0.35
    fillBox(pen, WHITE, { x: EDGE, y: 958, width: INNER_WIDTH, height: 3 })
    pen.restore()
    writeFacts(pen, details, 1052, WHITE)
  }
  write(pen, details.name, EDGE, hasFacts ? 900 : 1010, {
    size: 104,
    color: WHITE,
    fit: INNER_WIDTH,
  })

  // With less written below, the drop and the title move to the middle.
  pen.save()
  pen.translate(0, hasFacts ? 0 : details.name ? 60 : 170)
  const [x, top, radius] = [764, 92, 244]
  pen.fillStyle = WHITE
  pen.fill(drop(x, top, radius))
  const { photo } = details
  if (photo) {
    const inner = radius - 14
    photoIn(
      pen,
      photo,
      { x: x - inner, y: top + 26, width: inner * 2, height: inner * 2.62 },
      drop(x, top + 26, inner),
    )
  }
  write(
    pen,
    groupText(details),
    photo ? EDGE : x,
    photo ? 600 : 572,
    photo
      ? { size: 232, color: WHITE, fit: 430 }
      : { size: 250, color: palette.base, align: "center", fit: 370 },
  )
  const titleTop = photo ? 200 : 380
  const title = {
    size: 112,
    color: WHITE,
    fit: photo ? 430 : 420,
  } as const
  write(pen, CARD_TITLES.drop[0], EDGE, titleTop, title)
  write(pen, CARD_TITLES.drop[1], EDGE, titleTop + 128, title)
  pen.restore()
}

/** Warm radiant heart backdrop with donor rising cleanly in front of it. */
export function heartCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep } = shades(palette)
  const middle = CARD_WIDTH / 2
  const line = factLine(details)

  // Soft blush-ivory radial canvas with flowing pastel curve.
  pen.fillStyle = radial(
    pen,
    [middle, 440],
    960,
    [0, WHITE],
    [0.55, palette.soft],
    [1, mix(palette.soft, palette.base, 0.22)],
  )
  pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  // Subtle decorative ribbon wave across the middle-back.
  pen.fillStyle = clear(palette.base, 0.08)
  pen.fill(
    new Path2D(
      "M0 710 C260 610 540 820 840 660 C960 595 1030 620 1080 640 L1080 860 C820 790 540 970 220 840 C120 800 40 810 0 830 Z",
    ),
  )

  // Floating translucent mini-hearts for warmth.
  for (const [hx, hy, size, alpha] of [
    [116, 250, 74, 0.16],
    [956, 290, 92, 0.14],
    [136, 650, 56, 0.12],
    [930, 560, 62, 0.12],
  ] as const) {
    pen.save()
    pen.fillStyle = clear(palette.base, alpha)
    pen.fill(heart(hx, hy, size))
    pen.restore()
  }

  write(pen, CARD_TITLES.heart, middle, 154, {
    size: 120,
    fit: INNER_WIDTH,
    color: palette.ink,
    align: "center",
  })

  // Large glossy gradient heart backdrop (no hard forehead slicing!).
  pen.save()
  pen.shadowColor = clear(deep, 0.34)
  pen.shadowBlur = 52
  pen.shadowOffsetY = 20
  pen.fillStyle = linear(
    pen,
    [middle - 320, 220],
    [middle + 320, 900],
    [0, mix(bright, "#ff99b8", 0.32)],
    [0.52, palette.base],
    [1, deep],
  )
  pen.fill(heart(middle, 206, 760))
  pen.restore()

  // Crisp ECG heartbeat vector sweeping behind portrait shoulders.
  pen.save()
  pen.strokeStyle = clear(WHITE, 0.55)
  pen.lineWidth = 6
  pen.lineCap = "round"
  pen.lineJoin = "round"
  pen.stroke(
    new Path2D(
      "M0 570 H190 L225 525 L265 620 L312 465 L350 595 L382 570 H705 L736 530 L772 615 L814 470 L852 595 L884 570 H1080",
    ),
  )
  pen.restore()

  const { photo } = details
  if (photo?.person) {
    // Cutout donor rises cleanly in front of the heart!
    figure(
      paint,
      { x: 165, y: 245, width: 750, height: 705 },
      { shadow: clear(deep, 0.48) },
    )
    groupDrop(paint, 872, 650, 98, WHITE, palette.base)
  } else if (photo) {
    const frame = circle(middle, 560, 276)
    pen.save()
    pen.fillStyle = WHITE
    pen.fill(circle(middle, 560, 294))
    pen.restore()
    photoIn(
      pen,
      photo,
      { x: middle - 276, y: 284, width: 552, height: 552 },
      frame,
    )
    groupDrop(paint, 856, 650, 94, WHITE, palette.base)
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: middle - 230, y: 390, width: 460, height: 260 },
      WHITE,
    )
  }

  // Soft curved bottom veil so the donor blends cleanly above the name.
  pen.fillStyle = linear(
    pen,
    [0, 860],
    [0, 1020],
    [0, clear(palette.soft, 0)],
    [0.65, clear(palette.soft, 0.92)],
    [1, palette.soft],
  )
  pen.fillRect(0, 860, CARD_WIDTH, 160)

  write(pen, details.name || "গর্বিত রক্তদাতা", middle, line ? 1028 : 1072, {
    size: 94,
    color: palette.ink,
    align: "center",
    fit: INNER_WIDTH,
  })
  write(pen, line, middle, details.name ? 1112 : 1068, {
    size: 44,
    color: palette.base,
    weight: 500,
    align: "center",
    fit: INNER_WIDTH,
  })
}

/** A blood bag whose tube leads to the donor. */
export function bagCard({ pen, details, palette }: CardPaint) {
  fillBox(pen, palette.soft, PAGE)
  const bag = { x: EDGE, y: 150, width: 500, height: 690 }
  const outline = new Path2D()
  outline.roundRect(bag.x, bag.y, bag.width, bag.height, [70, 70, 150, 150])

  // The loop it hangs from, then the tube to the donor.
  pen.lineWidth = 22
  pen.lineCap = "round"
  pen.strokeStyle = palette.ink
  pen.beginPath()
  pen.arc(322, 128, 52, Math.PI, 0)
  pen.stroke()
  pen.strokeStyle = palette.base
  pen.beginPath()
  pen.moveTo(322, 840)
  pen.bezierCurveTo(322, 960, 640, 960, 640, 780)
  pen.bezierCurveTo(640, 700, 680, 640, 760, 640)
  pen.stroke()

  pen.fillStyle = WHITE
  pen.fill(outline)
  pen.save()
  pen.clip(outline)
  pen.fillStyle = palette.base
  pen.beginPath()
  pen.moveTo(bag.x, 280)
  pen.bezierCurveTo(240, 220, 400, 340, bag.x + bag.width, 270)
  pen.lineTo(bag.x + bag.width, 860)
  pen.lineTo(bag.x, 860)
  pen.fill()
  pen.restore()
  pen.lineWidth = 14
  pen.strokeStyle = palette.ink
  pen.stroke(outline)

  fillBox(pen, WHITE, { x: 128, y: 370, width: 388, height: 320 }, 28)
  write(pen, "রক্তের গ্রুপ", 322, 442, {
    size: 46,
    color: palette.ink,
    weight: 500,
    align: "center",
  })
  write(pen, groupText(details), 322, 630, {
    size: 210,
    color: palette.base,
    align: "center",
    fit: 340,
  })

  const title = {
    size: 118,
    color: palette.ink,
    fit: 370,
  } as const
  write(pen, CARD_TITLES.bag[0], 640, 244, title)
  write(pen, CARD_TITLES.bag[1], 640, 358, title)
  const { photo } = details
  if (photo) {
    pen.fillStyle = palette.base
    pen.fill(circle(836, 640, 176))
    photoIn(
      pen,
      photo,
      { x: 676, y: 480, width: 320, height: 320 },
      circle(836, 640, 160),
    )
  } else {
    pen.fillStyle = palette.base
    pen.fill(heart(836, 500, 300))
  }

  const line = factLine(details)
  write(pen, details.name, EDGE, line ? 1026 : 1080, {
    size: 92,
    color: palette.ink,
    fit: INNER_WIDTH,
  })
  write(pen, line, EDGE, details.name ? 1124 : 1080, {
    size: 46,
    color: palette.ink,
    weight: 500,
    fit: INNER_WIDTH,
  })
}

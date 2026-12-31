import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import {
  CREAM,
  brand,
  clear,
  fillPath,
  glossyDrop,
  linear,
  mix,
  paintPage,
  pictureIn,
  radial,
  shades,
  site,
} from "./art"
import { figure, fillLetters } from "./figure"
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

/** Viral tilted Polaroid sticker card over glowing neon SVG waves. */
export function glowCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, night } = shades(palette)
  const pink = "#f43f5e"
  const amber = "#fbbf24"

  paintPage(pen, mix(night, "#090b1a", 0.65))
  for (const [x, y, r, color] of [
    [160, 220, 560, clear(pink, 0.55)],
    [940, 420, 520, clear("#7c3aed", 0.5)],
    [540, 1180, 580, clear(bright, 0.45)],
  ] as const) {
    pen.fillStyle = radial(pen, [x, y], r, [0, color], [1, clear(WHITE, 0)])
    pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  }

  // Sweeping glowing neon SVG waves behind the Polaroid.
  for (const [data, color, width] of [
    ["M-20 470 C240 280 560 640 1100 360", clear(amber, 0.65), 8],
    ["M-20 820 C260 680 620 980 1100 720", clear(pink, 0.7), 10],
    ["M-20 880 C300 760 680 1040 1100 790", clear(WHITE, 0.25), 3],
  ] as const) {
    pen.save()
    pen.strokeStyle = color
    pen.lineWidth = width
    pen.lineCap = "round"
    pen.stroke(new Path2D(data))
    pen.restore()
  }

  // Sparkle SVG stars.
  for (const [cx, cy, s] of [
    [128, 340, 1.5],
    [954, 240, 1.7],
    [930, 890, 1.2],
    [140, 960, 1.1],
  ] as const) {
    pen.save()
    pen.translate(cx, cy)
    pen.scale(s, s)
    pen.fillStyle = amber
    pen.fill(
      new Path2D(
        "M0-16 C2-4 4-2 16 0 C4 2 2 4 0 16 C-2 4 -4 2 -16 0 C-4-2 -2-4 0-16 Z",
      ),
    )
    pen.restore()
  }

  brand(paint, EDGE - 14, 48, WHITE)
  site(pen, CARD_WIDTH - EDGE, 102, clear(WHITE, 0.9), "right")

  // Tilted viral Polaroid sticker frame!
  pen.save()
  pen.translate(MIDDLE, 625)
  pen.rotate(-0.06)
  pen.shadowColor = clear("#000000", 0.55)
  pen.shadowBlur = 60
  pen.shadowOffsetY = 26
  const polaroid = new Path2D()
  polaroid.roundRect(-330, -395, 660, 790, 32)
  pen.fillStyle = WHITE
  pen.fill(polaroid)
  pen.shadowColor = "transparent"

  const inner = new Path2D()
  inner.roundRect(-294, -360, 588, 596, 18)
  pen.save()
  pen.fillStyle = linear(
    pen,
    [-294, -360],
    [294, 236],
    [0, palette.soft],
    [1, mix(palette.base, WHITE, 0.55)],
  )
  pen.fill(inner)
  pen.clip(inner)
  if (details.photo?.person) {
    figure(paint, { x: -310, y: -330, width: 620, height: 570 })
  } else if (details.photo) {
    pictureIn(paint, { x: -294, y: -360, width: 588, height: 596 }, inner)
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: -200, y: -170, width: 400, height: 240 },
      palette.base,
    )
  }
  pen.restore()

  // Polaroid bottom caption.
  write(pen, details.name || "গর্বিত রক্তদাতা", 0, 322, {
    size: 68,
    align: "center",
    fit: 560,
    color: "#0f172a",
  })
  write(pen, factLine(details, "আমি রক্তদাতা ♥"), 0, 370, {
    size: 32,
    weight: 500,
    align: "center",
    fit: 560,
    color: palette.base,
  })
  pen.restore()

  // Overlapping pulse-heart hero sticker (top-left of Polaroid).
  pen.save()
  pen.translate(212, 272)
  pen.fillStyle = amber
  pen.shadowColor = clear("#000000", 0.4)
  pen.shadowBlur = 24
  pen.beginPath()
  pen.arc(0, 0, 68, 0, Math.PI * 2)
  pen.fill()
  pen.shadowColor = "transparent"
  pen.strokeStyle = "#0f172a"
  pen.lineWidth = 7
  pen.lineCap = "round"
  pen.lineJoin = "round"
  pen.stroke(new Path2D("M-36 0 H-18 L-9 -22 L5 24 L17 -12 L24 0 H36"))
  pen.restore()

  // Overlapping tilted blood-group sticker pill (bottom-right of Polaroid).
  pen.save()
  pen.translate(822, 850)
  pen.rotate(0.14)
  pen.shadowColor = clear("#000000", 0.45)
  pen.shadowBlur = 28
  const sticker = new Path2D()
  sticker.roundRect(-124, -76, 248, 152, 76)
  pen.fillStyle = pink
  pen.fill(sticker)
  pen.strokeStyle = WHITE
  pen.lineWidth = 10
  pen.stroke(sticker)
  pen.shadowColor = "transparent"
  fillLetters(
    pen,
    groupText(details),
    { x: -86, y: -44, width: 172, height: 88 },
    WHITE,
  )
  pen.restore()

  // Bold bottom slogan.
  write(pen, CARD_TITLES.glow, MIDDLE, 1192, {
    align: "center",
    fit: INNER_WIDTH,
    size: 112,
    color: WHITE,
  })
  write(pen, "রক্ত দিন, জীবন বাঁচান • আরোগদিশা", MIDDLE, 1272, {
    align: "center",
    fit: INNER_WIDTH,
    size: 40,
    color: amber,
    weight: 500,
  })
}

/** Bold Swiss / NGO split-column campaign poster with giant vertical blood group. */
export function duotoneCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep } = shades(palette)
  const sidebarWidth = 370

  // Clean crisp white right canvas + bold vibrant left campaign column.
  paintPage(pen, "#fcfbfa")
  pen.fillStyle = linear(
    pen,
    [0, 0],
    [0, CARD_HEIGHT],
    [0, palette.base],
    [1, deep],
  )
  pen.fillRect(0, 0, sidebarWidth, CARD_HEIGHT)

  // Subtle diagonal stripe texture inside the left column.
  pen.save()
  pen.beginPath()
  pen.rect(0, 0, sidebarWidth, CARD_HEIGHT)
  pen.clip()
  pen.strokeStyle = clear(WHITE, 0.08)
  pen.lineWidth = 18
  for (let y = -300; y < CARD_HEIGHT + 400; y += 72) {
    pen.beginPath()
    pen.moveTo(-40, y)
    pen.lineTo(sidebarWidth + 40, y - 220)
    pen.stroke()
  }
  pen.restore()

  // Top-left logo + vertical giant blood-group typography.
  brand(paint, 38, 48, CREAM)
  pen.save()
  pen.translate(185, 680)
  pen.rotate(-Math.PI / 2)
  write(pen, `GROUP ${groupText(details)}`, 0, 48, {
    size: 152,
    align: "center",
    fit: 820,
    color: WHITE,
  })
  pen.restore()

  // Bottom-left crisp SVG blood-drop icon.
  glossyDrop(pen, palette, 185, 1110, 62)
  site(pen, 185, 1306, CREAM, "center")

  // Curved accent wave sweeping behind the right portrait.
  fillPath(
    pen,
    `M${sidebarWidth} 0 L1080 0 L1080 340 C920 460 660 220 ${sidebarWidth} 370 Z`,
    palette.soft,
  )

  // Right column portrait in a crisp rounded frame.
  const frame = new Path2D()
  frame.roundRect(sidebarWidth + 52, 86, 606, 740, [48, 220, 48, 48])
  pen.save()
  pen.fillStyle = linear(
    pen,
    [sidebarWidth + 52, 86],
    [1028, 826],
    [0, bright],
    [1, palette.soft],
  )
  pen.fill(frame)
  pen.clip(frame)
  if (details.photo?.person) {
    figure(paint, { x: sidebarWidth + 32, y: 120, width: 646, height: 706 })
  } else if (details.photo) {
    pictureIn(
      paint,
      { x: sidebarWidth + 52, y: 86, width: 606, height: 740 },
      frame,
    )
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: sidebarWidth + 130, y: 310, width: 450, height: 280 },
      palette.base,
    )
  }
  pen.restore()

  // Right column stacked bold campaign typography.
  const rx = sidebarWidth + 56
  const rw = CARD_WIDTH - rx - 48
  write(pen, CARD_TITLES.duotone, rx, 972, {
    size: 112,
    color: palette.ink,
    fit: rw,
  })
  pen.fillStyle = palette.base
  pen.fillRect(rx, 1008, 160, 12)
  write(pen, details.name || "একজন রক্তদাতা", rx, 1122, {
    size: 86,
    color: palette.base,
    fit: rw,
  })
  write(pen, factLine(details, "স্বেচ্ছায় রক্ত দিন, পাশে থাকুন"), rx, 1202, {
    size: 40,
    weight: 500,
    color: "#334155",
    fit: rw,
  })

  // Crisp small heartbeat line under details.
  pen.save()
  pen.strokeStyle = clear(palette.base, 0.45)
  pen.lineWidth = 5
  pen.lineCap = "round"
  pen.lineJoin = "round"
  pen.stroke(
    new Path2D(
      `M${rx} 1264 H${rx + 180} L${rx + 205} 1236 L${rx + 232} 1290 L${rx + 260} 1244 L${rx + 282} 1264 H${rx + 560}`,
    ),
  )
  pen.restore()
}

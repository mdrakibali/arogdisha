import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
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

/** One heart in the middle, everything centred. */
export function heartCard({ pen, details, palette }: CardPaint) {
  const middle = CARD_WIDTH / 2
  const line = factLine(details)
  fillBox(pen, palette.soft, PAGE)
  write(pen, CARD_TITLES.heart, middle, 168, {
    size: 126,
    fit: INNER_WIDTH,
    color: palette.ink,
    align: "center",
  })
  pen.fillStyle = palette.base
  pen.fill(heart(middle, 212, 760))
  const { photo } = details
  if (photo) {
    photoIn(
      pen,
      photo,
      { x: middle - 352, y: 236, width: 704, height: 704 },
      heart(middle, 240, 700),
    )
    pen.fillStyle = palette.soft
    pen.fill(circle(836, 800, 138))
    pen.fillStyle = palette.base
    pen.fill(circle(836, 800, 122))
  }
  write(
    pen,
    groupText(details),
    photo ? 836 : middle,
    photo ? 836 : 628,
    photo
      ? { size: 106, color: WHITE, align: "center", fit: 196 }
      : { size: 290, color: WHITE, align: "center", fit: 560 },
  )
  write(pen, details.name, middle, line ? 1022 : 1070, {
    size: 92,
    color: palette.ink,
    align: "center",
    fit: INNER_WIDTH,
  })
  write(pen, line, middle, details.name ? 1118 : 1070, {
    size: 46,
    color: palette.ink,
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

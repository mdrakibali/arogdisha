import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import {
  CREAM,
  brand,
  clear,
  fillPath,
  linear,
  paintPage,
  pictureIn,
  shades,
  site,
} from "./art"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  EDGE,
  INNER_WIDTH,
  WHITE,
  dateText,
  drop,
  factLine,
  fillBox,
  groupText,
  timesText,
  write,
} from "./pen"

/** Dark, with the photo behind one long curve. */
export function heroCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep, night } = shades(palette)
  paintPage(pen, linear(pen, [0, 0], [1080, 1350], [0, deep], [1, night]))
  fillPath(
    pen,
    "M1080 0 C760 60 470 330 452 660 C436 930 330 1150 60 1350 L1080 1350 Z",
    linear(pen, [1000, 0], [300, 1350], [0, bright], [1, palette.base]),
  )
  pictureIn(
    paint,
    { x: 480, y: 110, width: 600, height: 1240 },
    new Path2D(
      "M1080 110 C800 170 560 400 530 700 C510 940 500 1140 480 1350 L1080 1350 Z",
    ),
  )
  pen.fillStyle = linear(
    pen,
    [0, 860],
    [0, 1290],
    [0, clear(night, 0)],
    [0.6, clear(night, 0.86)],
    [1, night],
  )
  pen.fillRect(0, 860, CARD_WIDTH, 490)

  brand(paint, EDGE, 72, CREAM)
  write(pen, groupText(details), EDGE - 6, 470, {
    size: 290,
    color: CREAM,
    fit: 430,
  })
  fillBox(pen, CREAM, { x: EDGE, y: 528, width: 300, height: 7 }, 4)
  const title = {
    size: 112,
    color: CREAM,
    fit: 390,
  } as const
  write(pen, CARD_TITLES.hero[0], EDGE, 664, title)
  write(pen, CARD_TITLES.hero[1], EDGE, 794, title)
  write(pen, details.name, EDGE, 1140, {
    size: 96,
    color: WHITE,
    fit: INNER_WIDTH,
  })
  write(pen, factLine(details), EDGE, 1214, {
    size: 46,
    color: CREAM,
    weight: 500,
    fit: INNER_WIDTH,
  })
  site(pen, EDGE, 1296, CREAM)
}

/** Light and airy, the photo on the left and one column of text. */
export function freshCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright } = shades(palette)
  paintPage(
    pen,
    linear(pen, [0, 0], [1080, 1350], [0, palette.soft], [0.7, WHITE]),
  )
  pictureIn(
    paint,
    { x: 0, y: 0, width: 660, height: CARD_HEIGHT },
    new Path2D(
      "M0 0 L560 0 C690 300 600 560 556 800 C520 1000 560 1180 660 1350 L0 1350 Z",
    ),
  )
  fillPath(
    pen,
    "M0 1210 C240 1100 420 1290 640 1230 C820 1180 960 1040 1080 1010 L1080 1350 L0 1350 Z",
    clear(palette.base, 0.34),
  )
  fillPath(
    pen,
    "M0 1290 C260 1190 480 1340 700 1260 C860 1200 980 1130 1080 1120 L1080 1350 L0 1350 Z",
    linear(pen, [0, 1200], [1080, 1350], [0, bright], [1, palette.base]),
  )

  brand(paint, 688, 60, palette.ink)
  const left = 704
  const fit = CARD_WIDTH - EDGE - left + 24
  pen.strokeStyle = palette.base
  pen.lineWidth = 9
  pen.stroke(drop(left + 38, 226, 36))
  fillBox(pen, palette.base, { x: 668, y: 370, width: 6, height: 590 }, 3)
  const title = { size: 104, color: palette.ink, fit } as const
  write(pen, CARD_TITLES.fresh[0], left, 440, title)
  write(pen, CARD_TITLES.fresh[1], left, 546, title)
  // The column is narrow, so a long name takes two lines.
  const words = details.name.trim().split(/\s+/)
  const half = Math.ceil(words.length / 2)
  const lines =
    words.length > 2
      ? [words.slice(0, half).join(" "), words.slice(half).join(" ")]
      : [details.name]
  lines.forEach((line, index) =>
    write(pen, line, left, (lines.length > 1 ? 622 : 646) + index * 56, {
      size: lines.length > 1 ? 50 : 60,
      color: palette.ink,
      fit,
    }),
  )
  write(pen, groupText(details), left - 4, 818, {
    size: 180,
    color: palette.base,
    fit,
  })
  const times = timesText(details)
  const small = { size: 46, color: palette.ink, weight: 500, fit } as const
  write(pen, times && `${times} রক্তদান`, left, 892, { ...small, weight: 700 })
  const date = dateText(details)
  write(pen, date && `শেষবার ${date}`, left, times ? 950 : 892, {
    ...small,
    size: 40,
  })
  site(pen, CARD_WIDTH - EDGE, 1310, WHITE, "right")
}

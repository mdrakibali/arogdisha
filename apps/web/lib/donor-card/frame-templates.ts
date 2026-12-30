import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import {
  CREAM,
  brand,
  clear,
  fillPath,
  linear,
  mix,
  paintPage,
  pictureIn,
  radial,
  shades,
  site,
} from "./art"
import {
  CARD_WIDTH,
  EDGE,
  INNER_WIDTH,
  WHITE,
  dateText,
  fillBox,
  groupText,
  timesText,
  write,
} from "./pen"

/** An arch between the blood group and the number of donations. */
export function archCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { deep, night } = shades(palette)
  const middle = CARD_WIDTH / 2
  paintPage(
    pen,
    radial(pen, [middle, 560], 900, [0, palette.base], [0.6, deep], [1, night]),
  )
  brand(paint, middle - 168, 52, CREAM)
  write(pen, CARD_TITLES.arch, middle, 336, {
    size: 172,
    color: CREAM,
    align: "center",
    fit: INNER_WIDTH,
  })
  fillPath(
    pen,
    "M0 960 C0 640 240 404 540 404 C840 404 1080 640 1080 960 L1080 1350 L0 1350 Z",
    linear(pen, [0, 404], [0, 1350], [0, WHITE], [1, palette.soft]),
  )
  pictureIn(
    paint,
    { x: 266, y: 470, width: 548, height: 680 },
    new Path2D(
      "M266 744 C266 592 388 470 540 470 C692 470 814 592 814 744 L814 1110 Q814 1150 774 1150 L306 1150 Q266 1150 266 1110 Z",
    ),
  )
  const side = { color: palette.base, align: "center", fit: 210 } as const
  const label = {
    size: 40,
    color: palette.ink,
    weight: 500,
    align: "center",
  } as const
  write(pen, groupText(details), 140, 900, { ...side, size: 150 })
  fillBox(pen, palette.base, { x: 76, y: 930, width: 128, height: 5 }, 3)
  write(pen, "গ্রুপ", 140, 986, label)
  const times = timesText(details)
  if (times) {
    write(pen, times.replace(" বার", ""), 940, 900, { ...side, size: 170 })
    fillBox(pen, palette.base, { x: 876, y: 930, width: 128, height: 5 }, 3)
    write(pen, "বার দিয়েছি", 940, 986, label)
  }
  if (details.name) {
    pen.font = `700 72px "Baloo Da 2"`
    // At least as wide as the photo it closes.
    const width = Math.min(
      INNER_WIDTH,
      Math.max(620, pen.measureText(details.name).width + 110),
    )
    fillBox(
      pen,
      palette.base,
      { x: middle - width / 2, y: 1092, width, height: 116 },
      58,
    )
    write(pen, details.name, middle, 1174, {
      size: 72,
      color: WHITE,
      align: "center",
      fit: INNER_WIDTH - 110,
    })
  }
  const date = dateText(details)
  write(pen, date && `শেষ রক্ত দিয়েছি ${date}`, middle, 1262, {
    ...label,
    size: 42,
  })
  site(pen, middle, 1322, palette.base, "center")
}

/** A soft round photo and the number of donations as the headline. */
export function bloomCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep } = shades(palette)
  const pale = mix(palette.soft, "#fff6e8", 0.6)
  paintPage(pen, linear(pen, [0, 0], [0, 1350], [0, WHITE], [1, pale]))
  fillPath(
    pen,
    "M-40 170 C90 40 420 50 560 240 C690 430 640 800 420 900 C220 990 60 920 -40 800 Z",
    linear(pen, [0, 100], [600, 900], [0, bright], [1, palette.base]),
  )
  pictureIn(
    paint,
    { x: -40, y: 90, width: 640, height: 800 },
    new Path2D(
      "M-40 196 C100 72 400 84 530 262 C650 440 602 774 400 866 C216 950 70 890 -40 780 Z",
    ),
  )

  brand(paint, 688, 64, palette.ink)
  const times = timesText(details)
  const big = times ? times.replace(" বার", "") : groupText(details)
  const left = 664
  const fit = CARD_WIDTH - 48 - left
  write(pen, big, left, 520, {
    size: 330,
    color: linear(pen, [0, 260], [0, 540], [0, bright], [1, deep]),
    fit,
  })
  write(pen, times ? "বার রক্তদান" : "রক্তের গ্রুপ", left, 612, {
    size: 78,
    color: palette.base,
    fit,
  })
  // One brush stroke, thin at both ends.
  fillPath(
    pen,
    `M${left} 672 C760 630 900 628 1020 650 C900 642 780 652 ${left} 672 Z`,
    palette.base,
  )
  fillBox(pen, palette.base, { x: left, y: 720, width: 7, height: 170 }, 4)
  const title = {
    size: 84,
    color: palette.ink,
    fit: fit - 34,
  } as const
  write(pen, CARD_TITLES.bloom[0], left + 34, 786, title)
  write(pen, CARD_TITLES.bloom[1], left + 34, 872, title)

  const wide = write(pen, details.name, EDGE, 1034, {
    size: 84,
    color: palette.ink,
    fit: times ? 640 : INNER_WIDTH,
  })
  if (times) {
    const x = EDGE + (wide ? wide + 34 : 0)
    if (wide) fillBox(pen, palette.base, { x, y: 966, width: 5, height: 84 }, 3)
    write(pen, groupText(details), x + (wide ? 38 : 0), 1036, {
      size: 100,
      color: palette.base,
      fit: 220,
    })
  }
  const date = dateText(details)
  write(pen, date && `শেষ রক্ত দিয়েছি ${date}`, EDGE, 1106, {
    size: 44,
    color: palette.ink,
    weight: 500,
  })
  fillPath(
    pen,
    "M0 1240 C220 1150 420 1290 640 1240 C840 1190 930 1090 1080 1070 L1080 1350 L0 1350 Z",
    clear(palette.base, 0.28),
  )
  fillPath(
    pen,
    "M0 1310 C300 1200 520 1330 720 1270 C880 1220 980 1150 1080 1140 L1080 1350 L0 1350 Z",
    linear(pen, [0, 1200], [1080, 1350], [0, bright], [1, palette.base]),
  )
  site(pen, CARD_WIDTH - EDGE, 1316, WHITE, "right")
}

import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import {
  brand,
  clear,
  fillPath,
  linear,
  mix,
  paintPage,
  pictureIn,
  shades,
  site,
} from "./art"
import { figure, fillLetters } from "./figure"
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

/** Airy cream editorial poster with botanical waves, vertical ribbon & capsule photo. */
export function archCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep } = shades(palette)
  const cream = "#fff9f0"
  const gold = "#d99b26"

  paintPage(pen, cream)

  // Subtle dotted grid texture top-left.
  pen.fillStyle = clear(palette.base, 0.14)
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      pen.beginPath()
      pen.arc(76 + col * 36, 210 + row * 36, 4.5, 0, Math.PI * 2)
      pen.fill()
    }
  }

  // Flowing pastel SVG waves across bottom.
  fillPath(
    pen,
    "M0 990 C240 890 480 1070 760 950 C920 880 1020 920 1080 940 L1080 1350 L0 1350 Z",
    clear(palette.base, 0.12),
  )
  fillPath(
    pen,
    "M0 1055 C300 960 560 1130 860 1020 C960 985 1030 1000 1080 1015 L1080 1350 L0 1350 Z",
    linear(pen, [0, 1000], [CARD_WIDTH, 1350], [0, palette.base], [1, deep]),
  )

  // Vertical blood-group ribbon hanging from top-left.
  fillPath(
    pen,
    "M72 0 H258 V410 L165 360 L72 410 Z",
    linear(pen, [72, 0], [258, 410], [0, bright], [1, palette.base]),
  )
  write(pen, groupText(details), 165, 224, {
    size: 112,
    align: "center",
    fit: 150,
    color: WHITE,
  })
  // Small crisp heart SVG icon inside ribbon.
  pen.save()
  pen.translate(165, 290)
  pen.fillStyle = clear(WHITE, 0.9)
  pen.fill(
    new Path2D(
      "M0 18 C-26 2 -36-16 -22-28 C-12-36 -2-28 0-20 C2-28 12-36 22-28 C36-16 26 2 0 18 Z",
    ),
  )
  pen.restore()

  // Offset capsule portrait frame on the right.
  const capsule = new Path2D()
  capsule.roundRect(430, 170, 576, 780, [288, 288, 84, 84])
  pen.save()
  pen.fillStyle = linear(
    pen,
    [430, 170],
    [1006, 950],
    [0, palette.soft],
    [1, mix(palette.base, WHITE, 0.65)],
  )
  pen.fill(capsule)
  pen.strokeStyle = gold
  pen.lineWidth = 6
  pen.stroke(capsule)
  if (details.photo?.person) {
    pen.clip(capsule)
    figure(paint, { x: 410, y: 200, width: 616, height: 750 })
  } else if (details.photo) {
    pictureIn(paint, { x: 430, y: 170, width: 576, height: 780 }, capsule)
  } else {
    fillLetters(
      pen,
      groupText(details),
      { x: 520, y: 420, width: 396, height: 260 },
      palette.base,
    )
  }
  pen.restore()

  // Delicate SVG olive-leaf sprig beside the capsule.
  pen.save()
  pen.fillStyle = gold
  for (const [x, y, rot] of [
    [418, 690, -0.7],
    [396, 756, -0.9],
    [408, 822, -1.1],
  ] as const) {
    pen.save()
    pen.translate(x, y)
    pen.rotate(rot)
    pen.fill(new Path2D("M0 0 C14-10 30-6 40 8 C24 14 8 10 0 0 Z"))
    pen.restore()
  }
  pen.restore()

  // Left-aligned expressive typography.
  write(pen, "আমি", EDGE, 560, { size: 118, color: palette.ink })
  write(pen, "রক্ত", EDGE, 690, { size: 128, color: palette.base })
  write(pen, "দিই", EDGE, 820, { size: 128, color: palette.ink })

  const times = timesText(details)
  const date = dateText(details)
  const detailLine = [times && `${times} রক্তদান`, date && `শেষবার ${date}`]
    .filter(Boolean)
    .join(" · ")

  // White brand & donor details on the deep bottom wave.
  write(pen, details.name || "গর্বিত রক্তদাতা", EDGE, 1170, {
    size: 92,
    color: WHITE,
    fit: INNER_WIDTH,
  })
  write(pen, detailLine || "এক ফোঁটা রক্তে বেঁচে থাকুক হাসি", EDGE, 1244, {
    size: 40,
    color: palette.soft,
    weight: 500,
    fit: 640,
  })
  brand(paint, CARD_WIDTH - EDGE - 250, 36, palette.ink)
  site(pen, CARD_WIDTH - EDGE, 1296, clear(WHITE, 0.9), "right")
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

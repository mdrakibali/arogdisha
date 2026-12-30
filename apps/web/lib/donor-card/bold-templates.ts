import { CARD_TITLE } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  EDGE,
  INNER_WIDTH,
  WHITE,
  circle,
  dateText,
  drop,
  factLine,
  fillBox,
  groupText,
  photoIn,
  timesText,
  write,
} from "./pen"

const PAGE = { x: 0, y: 0, width: CARD_WIDTH, height: CARD_HEIGHT }

/** A large photo with the title running up its side. */
export function posterCard({ pen, details, palette }: CardPaint) {
  const line = factLine(details)
  const picture = { x: 300, y: 0, width: 780, height: 940 }
  fillBox(pen, palette.base, PAGE)
  const { photo } = details
  if (photo) {
    photoIn(pen, photo, picture)
    write(pen, groupText(details), 150, 182, {
      size: 150,
      color: WHITE,
      align: "center",
      fit: 236,
    })
  } else {
    fillBox(pen, palette.soft, picture)
    write(pen, groupText(details), 690, 640, {
      size: 480,
      color: palette.base,
      align: "center",
      fit: 660,
    })
  }
  pen.save()
  pen.translate(196, 904)
  pen.rotate(-Math.PI / 2)
  write(pen, CARD_TITLE.join(" "), 0, 0, {
    size: 136,
    color: WHITE,
    fit: photo ? 660 : 840,
  })
  pen.restore()
  write(pen, details.name, EDGE, line ? 1036 : 1086, {
    size: 88,
    color: WHITE,
    fit: INNER_WIDTH,
  })
  write(pen, line, EDGE, details.name ? 1130 : 1072, {
    size: 46,
    color: WHITE,
    weight: 500,
    fit: INNER_WIDTH,
  })
}

/** The blood group fills the page, half full of blood. */
export function lettersCard({ pen, details, palette }: CardPaint) {
  fillBox(pen, WHITE, PAGE)
  const letters = document.createElement("canvas")
  letters.width = CARD_WIDTH
  letters.height = 760
  const ink = letters.getContext("2d")
  if (ink) {
    write(ink, groupText(details), CARD_WIDTH / 2, 590, {
      size: 640,
      color: palette.soft,
      align: "center",
      fit: 960,
    })
    ink.globalCompositeOperation = "source-atop"
    ink.fillStyle = palette.base
    ink.beginPath()
    ink.moveTo(0, 330)
    ink.bezierCurveTo(300, 230, 420, 420, 660, 330)
    ink.bezierCurveTo(820, 270, 940, 300, CARD_WIDTH, 340)
    ink.lineTo(CARD_WIDTH, 760)
    ink.lineTo(0, 760)
    ink.fill()
    pen.drawImage(letters, 0, 0)
  }
  write(pen, CARD_TITLE.join(" "), CARD_WIDTH / 2, 790, {
    size: 148,
    color: palette.ink,
    align: "center",
    fit: INNER_WIDTH,
  })

  const { photo } = details
  const line = factLine(details)
  const left = photo ? 336 : EDGE
  const width = CARD_WIDTH - EDGE - left
  fillBox(pen, palette.soft, { x: 0, y: 868, width: CARD_WIDTH, height: 300 })
  if (photo)
    photoIn(
      pen,
      photo,
      { x: EDGE, y: 904, width: 228, height: 228 },
      circle(186, 1018, 114),
    )
  write(pen, details.name, left, line ? 996 : 1046, {
    size: 88,
    color: palette.ink,
    fit: width,
  })
  write(pen, line, left, details.name ? 1092 : 1034, {
    size: 46,
    color: palette.ink,
    weight: 500,
    fit: width,
  })
}

const [COLUMNS, ROWS] = [10, 3]

/** One drop for each donation. */
export function countCard({ pen, details, palette }: CardPaint) {
  fillBox(pen, palette.base, PAGE)
  const { photo, times } = details
  const badge = { x: 838, y: 250, radius: 172 }
  pen.fillStyle = WHITE
  if (photo) {
    pen.fill(circle(badge.x, badge.y, badge.radius))
    photoIn(
      pen,
      photo,
      {
        x: badge.x - 158,
        y: badge.y - 158,
        width: 316,
        height: 316,
      },
      circle(badge.x, badge.y, 158),
    )
  } else pen.fill(drop(badge.x, 60, 160))
  write(pen, CARD_TITLE.join(" "), EDGE, 176, {
    size: 100,
    color: WHITE,
    fit: 560,
  })
  const count = timesText(details)
  if (!photo && count)
    write(pen, groupText(details), badge.x, 372, {
      size: 150,
      color: palette.base,
      align: "center",
      fit: 250,
    })
  write(pen, count || groupText(details), EDGE, 432, {
    size: 260,
    color: WHITE,
    fit: 560,
  })
  const group = `গ্রুপ ${groupText(details)}`
  write(pen, count ? `রক্ত দিয়েছি, ${group}` : "রক্তের গ্রুপ", EDGE, 528, {
    size: 64,
    color: WHITE,
    fit: INNER_WIDTH,
  })

  const step = INNER_WIDTH / COLUMNS
  for (let index = 0; index < COLUMNS * ROWS; index += 1) {
    pen.save()
    pen.globalAlpha = index < (times ?? 0) ? 1 : 0.2
    pen.fillStyle = WHITE
    pen.fill(
      drop(
        EDGE + step * ((index % COLUMNS) + 0.5),
        590 + Math.floor(index / COLUMNS) * 112,
        32,
      ),
    )
    pen.restore()
  }
  const date = dateText(details)
  write(pen, details.name, EDGE, date ? 1020 : 1070, {
    size: 92,
    color: WHITE,
    fit: INNER_WIDTH,
  })
  write(
    pen,
    date && `শেষ রক্ত দিয়েছি ${date}`,
    EDGE,
    details.name ? 1118 : 1070,
    {
      size: 46,
      color: WHITE,
      weight: 500,
    },
  )
}

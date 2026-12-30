import type {
  CardArea,
  CardPaint,
  DonorCardDetails,
} from "@/types/donor-card.type"
import { CARD_SITE, CARD_TITLES } from "@/constants/donor-card.constant"
import { clear, linear, mix, paintPage, radial, shades } from "./art"
import { fillLetters, mark, standIn } from "./figure"
import {
  CARD_WIDTH,
  EDGE,
  INNER_WIDTH,
  WHITE,
  dateText,
  fillBox,
  groupText,
  photoIn,
  setLetters,
  timesText,
  write,
} from "./pen"

type Pen = CanvasRenderingContext2D

const PAPER = "#faf7f0"
const INK = "#1c1a18"
const RIGHT = CARD_WIDTH - EDGE
const PICTURE: CardArea = { x: EDGE, y: 540, width: 560, height: 610 }
const COLUMN = { x: 668, width: RIGHT - 668 } as const

/** Words in lines that fit, and where the next line would stand. */
function paragraph(
  pen: Pen,
  text: string,
  x: number,
  y: number,
  width: number,
  size: number,
) {
  const step = size * 1.42
  let line = ""
  for (const word of text.split(" ")) {
    const longer = line ? `${line} ${word}` : word
    setLetters(pen, longer, { size, weight: 500 })
    if (line && pen.measureText(longer).width > width) {
      write(pen, line, x, y, { size, weight: 500, color: INK })
      y += step
      line = word
    } else line = longer
  }
  write(pen, line, x, y, { size, weight: 500, color: INK })
  return y + step
}

function story(details: DonorCardDetails) {
  const times = timesText(details)
  const date = dateText(details)
  return (
    [
      times && `এ পর্যন্ত রক্ত দিয়েছেন ${times}।`,
      date && `শেষবার দিয়েছেন ${date}।`,
    ]
      .filter(Boolean)
      .join(" ") || "স্বেচ্ছায় রক্ত দেন, দরকারে পাশে থাকেন।"
  )
}

const rule = (pen: Pen, y: number, height: number) =>
  fillBox(pen, INK, { x: EDGE, y, width: INNER_WIDTH, height })

/** The donor on the front page. */
export function newsCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { bright, deep } = shades(palette)
  const { photo } = details
  paintPage(pen, PAPER)
  pen.fillStyle = radial(
    pen,
    [540, 620],
    950,
    [0.7, clear("#c9b48a", 0)],
    [1, clear("#c9b48a", 0.3)],
  )
  pen.fillRect(0, 0, 1080, 1350)

  mark(paint, 540 - 230, 40, 460, INK)
  rule(pen, 206, 8)
  rule(pen, 262, 3)
  write(pen, "রক্তদান সংখ্যা", EDGE, 250, { size: 34, color: INK })
  write(pen, CARD_SITE, RIGHT, 250, { size: 34, color: INK, align: "right" })

  const big = { align: "center", fit: INNER_WIDTH } as const
  write(pen, "রক্ত দিয়ে পাশে দাঁড়ালেন", 540, 370, {
    ...big,
    size: 96,
    color: INK,
  })
  write(pen, details.name || "একজন রক্তদাতা", 540, 492, {
    ...big,
    size: 118,
    color: palette.base,
  })

  // The picture of the day.
  pen.fillStyle = linear(
    pen,
    [PICTURE.x, PICTURE.y],
    [PICTURE.x + PICTURE.width, PICTURE.y + PICTURE.height],
    [0, bright],
    [1, deep],
  )
  pen.fillRect(PICTURE.x, PICTURE.y, PICTURE.width, PICTURE.height)
  const frame = new Path2D()
  frame.rect(PICTURE.x, PICTURE.y, PICTURE.width, PICTURE.height)
  if (photo?.person) {
    pen.save()
    pen.clip(frame)
    const at = standIn(photo.person, {
      ...PICTURE,
      x: PICTURE.x - 70,
      width: 700,
      y: PICTURE.y + 40,
      height: PICTURE.height - 40,
    })
    pen.drawImage(photo.person, at.x, at.y, at.width, at.height)
    pen.restore()
  } else if (photo) photoIn(pen, photo, PICTURE, frame)
  else
    fillLetters(
      pen,
      groupText(details),
      { x: PICTURE.x + 70, y: PICTURE.y + 150, width: 420, height: 310 },
      WHITE,
    )

  // The column beside it.
  const { x, width } = COLUMN
  pen.fillStyle = palette.base
  pen.fillRect(x, 540, width, 230)
  fillLetters(
    pen,
    groupText(details),
    { x: x + 40, y: 566, width: width - 80, height: 118 },
    WHITE,
  )
  write(pen, "গ্রুপের রক্তদাতা", x + width / 2, 742, {
    size: 38,
    color: WHITE,
    align: "center",
  })
  let y = paragraph(pen, story(details), x, 824, width, 37)
  y += 4
  fillBox(pen, clear(INK, 0.35), { x, y: y - 32, width, height: 2 })
  write(pen, "আপনিও রক্ত দিন", x, y + 22, {
    size: 42,
    color: palette.base,
  })
  paragraph(pen, "কার রক্ত লাগবে, আরোগদিশায় দেখুন।", x, y + 74, width, 34)

  rule(pen, 1186, 3)
  write(pen, CARD_TITLES.news, 540, 1306, {
    ...big,
    size: 124,
    color: mix(palette.ink, INK, 0.3),
  })
}

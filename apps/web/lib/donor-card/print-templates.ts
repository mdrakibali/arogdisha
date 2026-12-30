import { CARD_TITLE } from "@/constants/donor-card.constant"
import type { CardPaint } from "@/types/donor-card.type"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  WHITE,
  circle,
  dateText,
  drop,
  facts,
  fillBox,
  groupText,
  photoIn,
  timesText,
  write,
} from "./pen"

const PAGE = { x: 0, y: 0, width: CARD_WIDTH, height: CARD_HEIGHT }

/** A postage stamp, with the number of donations as its postmark. */
export function stampCard({ pen, details, palette }: CardPaint) {
  fillBox(pen, palette.base, PAGE)
  pen.save()
  pen.translate(CARD_WIDTH / 2, 590)
  pen.rotate(-0.045)
  const [width, height, tooth] = [800, 1000, 50]
  const [left, top] = [-width / 2, -height / 2]
  fillBox(pen, WHITE, { x: left, y: top, width, height })
  pen.fillStyle = palette.base
  for (let x = 0; x <= width; x += tooth)
    for (const y of [top, -top]) pen.fill(circle(left + x, y, 15))
  for (let y = 0; y <= height; y += tooth)
    for (const x of [left, -left]) pen.fill(circle(x, top + y, 15))

  const picture = { x: left + 50, y: top + 50, width: 700, height: 610 }
  const { photo } = details
  if (photo) photoIn(pen, photo, picture)
  else {
    fillBox(pen, palette.soft, picture)
    pen.fillStyle = palette.base
    pen.fill(drop(0, top + 104, 188))
  }
  const text = left + 54
  write(pen, CARD_TITLE.join(" "), text, top + 758, {
    size: 88,
    color: palette.ink,
    fit: 440,
  })
  write(pen, details.name, text, top + 828, {
    size: 56,
    color: palette.ink,
    fit: 440,
  })
  const date = dateText(details)
  write(pen, date && `শেষবার ${date}`, text, top + (details.name ? 904 : 834), {
    size: 40,
    color: palette.ink,
    weight: 500,
    fit: 440,
  })
  write(pen, groupText(details), -left - 50, top + 880, {
    size: 210,
    color: palette.base,
    align: "right",
    fit: 230,
  })
  pen.restore()

  const times = timesText(details)
  if (!times) return
  const seal = { x: 880, y: 196 }
  pen.fillStyle = WHITE
  pen.fill(circle(seal.x, seal.y, 134))
  pen.fillStyle = palette.ink
  pen.fill(circle(seal.x, seal.y, 122))
  write(pen, times, seal.x, seal.y + 14, {
    size: 82,
    color: WHITE,
    align: "center",
    fit: 200,
  })
  write(pen, "রক্ত দিয়েছি", seal.x, seal.y + 62, {
    size: 36,
    color: WHITE,
    weight: 500,
    align: "center",
  })
}

/** A name card on a ribbon, like the ones worn at a blood camp. */
export function badgeCard({ pen, details, palette }: CardPaint) {
  fillBox(pen, palette.soft, PAGE)
  fillBox(pen, palette.ink, { x: 486, y: 0, width: 108, height: 150 })
  const card = { x: 108, y: 104, width: 864, height: 990 }
  fillBox(pen, WHITE, card, 48)
  pen.fillStyle = palette.base
  pen.beginPath()
  pen.roundRect(card.x, card.y, card.width, 250, [48, 48, 0, 0])
  pen.fill()
  fillBox(pen, palette.soft, { x: 460, y: 134, width: 160, height: 34 }, 17)
  write(pen, CARD_TITLE.join(" "), CARD_WIDTH / 2, 300, {
    size: 108,
    color: WHITE,
    align: "center",
  })

  const picture = { x: 160, y: 406, width: 340, height: 425 }
  const frame = new Path2D()
  frame.roundRect(picture.x, picture.y, picture.width, picture.height, 28)
  const { photo } = details
  if (photo) photoIn(pen, photo, picture, frame)
  else {
    fillBox(pen, palette.soft, picture, 28)
    pen.fillStyle = palette.base
    pen.fill(drop(330, 456, 122))
  }
  write(pen, "রক্তের গ্রুপ", 552, 464, {
    size: 46,
    color: palette.ink,
    weight: 500,
  })
  write(pen, groupText(details), 548, 640, {
    size: 218,
    color: palette.base,
    fit: 370,
  })
  let y = 730
  for (const { value, label } of facts(details)) {
    const wide = write(pen, value, 552, y, {
      size: 50,
      color: palette.ink,
      fit: 370,
    })
    if (wide < 150)
      write(pen, label, 552 + wide + 18, y, {
        size: 40,
        color: palette.ink,
        weight: 500,
      })
    else
      write(pen, label, 552, y + 48, {
        size: 38,
        color: palette.ink,
        weight: 500,
      })
    y += 76
  }
  write(pen, details.name, 160, 990, {
    size: 100,
    color: palette.ink,
    fit: 760,
  })
}

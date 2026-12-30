import { toBengaliNumber } from "@arogdisha/utils"

import { bloodGroupLabel } from "@/lib/community"
import type {
  CardArea,
  CardPhoto,
  DonorCardDetails,
} from "@/types/donor-card.type"

/** 4:5, the tallest picture a Facebook feed shows without cropping. */
export const CARD_WIDTH = 1080
export const CARD_HEIGHT = 1350
export const FOOTER_TOP = 1168
export const EDGE = 72
export const INNER_WIDTH = CARD_WIDTH - EDGE * 2
export const WHITE = "#ffffff"

type Pen = CanvasRenderingContext2D

type TextStyle = {
  readonly size: number
  readonly color: string | CanvasGradient
  readonly weight?: 500 | 700 | 800
  readonly align?: CanvasTextAlign
  /** The text shrinks until it fits this width. */
  readonly fit?: number
}

/** Every card is written in the font of the site. */
export const cardFont = (size: number, weight = 800) =>
  `${weight} ${size}px "Baloo Da 2", "Manrope", sans-serif`

/** Sets the letters so the line fits, and says how wide it is. */
export function setLetters(
  pen: Pen,
  text: string,
  { size, weight = 800, align = "left", fit }: Omit<TextStyle, "color">,
) {
  pen.font = cardFont(size, weight)
  const width = pen.measureText(text).width
  const shrink = fit && width > fit ? fit / width : 1
  if (shrink < 1) pen.font = cardFont(Math.floor(size * shrink), weight)
  pen.textAlign = align
  return width * shrink
}

/** Writes one line on its baseline and says how wide it became. */
export function write(
  pen: Pen,
  text: string,
  x: number,
  y: number,
  { color, ...letters }: TextStyle,
) {
  const width = setLetters(pen, text, letters)
  pen.fillStyle = color
  pen.fillText(text, x, y)
  return width
}

export function fillBox(pen: Pen, color: string, box: CardArea, radius = 0) {
  pen.fillStyle = color
  pen.beginPath()
  pen.roundRect(box.x, box.y, box.width, box.height, radius)
  pen.fill()
}

export function circle(x: number, y: number, radius: number) {
  const path = new Path2D()
  path.arc(x, y, radius, 0, Math.PI * 2)
  return path
}

/** A blood drop whose round part reaches `radius` on both sides of `x`. */
export function drop(x: number, top: number, radius: number) {
  const middle = top + radius * 1.62
  const path = new Path2D()
  path.moveTo(x, top)
  path.bezierCurveTo(
    x - radius * 0.22,
    top + radius * 0.62,
    x - radius,
    middle - radius * 0.62,
    x - radius,
    middle,
  )
  path.arc(x, middle, radius, Math.PI, 0, true)
  path.bezierCurveTo(
    x + radius,
    middle - radius * 0.62,
    x + radius * 0.22,
    top + radius * 0.62,
    x,
    top,
  )
  path.closePath()
  return path
}

/** A heart in a square box of `size`, centred on `x`. */
export function heart(x: number, top: number, size: number) {
  const at = (dx: number, dy: number) =>
    [x + dx * size, top + dy * size] as const
  const path = new Path2D()
  path.moveTo(...at(0, 0.24))
  path.bezierCurveTo(...at(-0.08, 0.04), ...at(-0.5, -0.04), ...at(-0.5, 0.32))
  path.bezierCurveTo(...at(-0.5, 0.6), ...at(-0.18, 0.78), ...at(0, 0.95))
  path.bezierCurveTo(...at(0.18, 0.78), ...at(0.5, 0.6), ...at(0.5, 0.32))
  path.bezierCurveTo(...at(0.5, -0.04), ...at(0.08, 0.04), ...at(0, 0.24))
  path.closePath()
  return path
}

/** Fills the box with the chosen part. Faces sit high, so the top stays. */
export function photoIn(
  pen: Pen,
  { source, area, ground }: CardPhoto,
  box: CardArea,
  clip?: Path2D,
) {
  const scale = Math.max(box.width / area.width, box.height / area.height)
  const width = box.width / scale
  const height = box.height / scale
  pen.save()
  if (clip) pen.clip(clip)
  if (ground) fillBox(pen, ground, box)
  pen.drawImage(
    source,
    area.x + (area.width - width) / 2,
    area.y + (area.height - height) * 0.3,
    width,
    height,
    box.x,
    box.y,
    box.width,
    box.height,
  )
  pen.restore()
}

export const groupText = (details: DonorCardDetails) =>
  bloodGroupLabel(details.group)

export const timesText = (details: DonorCardDetails) =>
  details.times ? `${toBengaliNumber(details.times)} বার` : ""

export const dateText = (details: DonorCardDetails) =>
  details.lastDonatedOn
    ? new Intl.DateTimeFormat("bn-BD", {
        dateStyle: "long",
        timeZone: "UTC",
      })
        .format(new Date(`${details.lastDonatedOn}T00:00:00Z`))
        .replace(",", "")
    : ""

export function facts(details: DonorCardDetails) {
  return [
    { value: timesText(details), label: "রক্ত দিয়েছি" },
    { value: dateText(details), label: "শেষ রক্ত দিয়েছি" },
  ].filter(({ value }) => value)
}

/**
 * "৫ বার রক্ত দিয়েছি, শেষবার ১৫ ডিসেম্বর ২০২৬". Without either, `empty` still
 * says what the card is about.
 */
export function factLine(details: DonorCardDetails, empty = "আমি রক্তদাতা") {
  const times = timesText(details)
  const date = dateText(details)
  return (
    [times && `${times} রক্ত দিয়েছি`, date && `শেষবার ${date}`]
      .filter(Boolean)
      .join(", ") || empty
  )
}

/** Value over label, side by side from the left. */
export function writeFacts(
  pen: Pen,
  details: DonorCardDetails,
  y: number,
  color: string,
) {
  let x = EDGE
  for (const { value, label } of facts(details)) {
    const wide = write(pen, value, x, y, { size: 68, color })
    const under = write(pen, label, x, y + 56, { size: 38, color, weight: 500 })
    x += Math.max(wide, under) + 84
  }
}

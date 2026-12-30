import { CARD_SITE } from "@/constants/donor-card.constant"
import type { CardArea, CardPaint, CardPalette } from "@/types/donor-card.type"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  WHITE,
  circle,
  drop,
  fillBox,
  photoIn,
  write,
} from "./pen"

type Pen = CanvasRenderingContext2D
type Stop = readonly [at: number, color: string]
type Point = readonly [x: number, y: number]

/** Warm white for large letters on dark colours. */
export const CREAM = "#ffedd2"

const parts = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))

/** `share` of the second colour in the first, as `#rrggbb`. */
export function mix(one: string, other: string, share: number) {
  const second = parts(other)
  return `#${parts(one)
    .map((part, index) =>
      Math.round(part + ((second[index] ?? part) - part) * share)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`
}

/** The same colour with more light in it. */
const brighten = (hex: string) =>
  `#${parts(hex)
    .map((part) =>
      Math.min(255, Math.round(part * 1.3 + 14))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`

/** `#rrggbb` with an opacity from 0 to 1. */
export const clear = (hex: string, opacity: number) =>
  `${hex}${Math.round(opacity * 255)
    .toString(16)
    .padStart(2, "0")}`

export const shades = ({ base }: CardPalette) => ({
  bright: brighten(base),
  deep: mix(base, "#000000", 0.5),
  night: mix(base, "#000000", 0.76),
})

function withStops(gradient: CanvasGradient, stops: readonly Stop[]) {
  for (const [at, color] of stops) gradient.addColorStop(at, color)
  return gradient
}

export const linear = (
  pen: Pen,
  [x1, y1]: Point,
  [x2, y2]: Point,
  ...stops: Stop[]
) => withStops(pen.createLinearGradient(x1, y1, x2, y2), stops)

export const radial = (
  pen: Pen,
  [x, y]: Point,
  radius: number,
  ...stops: Stop[]
) => withStops(pen.createRadialGradient(x, y, 0, x, y, radius), stops)

export function paintPage(pen: Pen, color: string | CanvasGradient) {
  pen.fillStyle = color
  pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
}

/** A closed path from SVG path data in card coordinates. */
export function fillPath(
  pen: Pen,
  data: string,
  color: string | CanvasGradient,
) {
  pen.fillStyle = color
  pen.fill(new Path2D(data))
}

/** A drop with light on it, so it looks round. */
export function glossyDrop(
  pen: Pen,
  palette: CardPalette,
  x: number,
  top: number,
  radius: number,
) {
  const { bright, deep } = shades(palette)
  const middle = top + radius * 1.62
  pen.save()
  pen.shadowColor = clear(deep, 0.45)
  pen.shadowBlur = radius * 0.3
  pen.shadowOffsetY = radius * 0.12
  pen.fillStyle = withStops(
    pen.createRadialGradient(
      x - radius * 0.35,
      middle - radius * 0.35,
      radius * 0.05,
      x,
      middle,
      radius * 1.5,
    ),
    [
      [0, mix(bright, WHITE, 0.25)],
      [0.45, palette.base],
      [1, deep],
    ],
  )
  pen.fill(drop(x, top, radius))
  pen.restore()
  pen.save()
  pen.strokeStyle = clear(WHITE, 0.6)
  pen.lineWidth = radius * 0.09
  pen.lineCap = "round"
  pen.beginPath()
  pen.arc(x, middle, radius * 0.72, Math.PI * 0.86, Math.PI * 1.16)
  pen.stroke()
  pen.restore()
}

const CELLS = [
  [0.12, 0.16, 0.09],
  [0.84, 0.12, 0.13],
  [0.92, 0.52, 0.07],
  [0.1, 0.62, 0.12],
  [0.8, 0.86, 0.1],
  [0.3, 0.92, 0.06],
  [0.44, 0.07, 0.05],
] as const

/** Red cells around one drop: the picture of a card without a photo. */
function cellsIn(pen: Pen, palette: CardPalette, box: CardArea) {
  const { x, y, width, height } = box
  fillBox(pen, palette.soft, box)
  pen.fillStyle = linear(
    pen,
    [x, y],
    [x + width, y + height],
    [0, clear(palette.base, 0.12)],
    [1, clear(palette.base, 0.5)],
  )
  pen.fillRect(x, y, width, height)
  for (const [across, down, size] of CELLS) {
    const at: Point = [x + width * across, y + height * down]
    const radius = Math.min(width, height) * size
    pen.fillStyle = radial(
      pen,
      at,
      radius,
      [0, clear(palette.base, 0.55)],
      [0.55, clear(palette.base, 0.3)],
      [1, clear(palette.base, 0.55)],
    )
    pen.fill(circle(at[0], at[1], radius))
  }
  const radius = Math.min(width, height) * 0.27
  glossyDrop(
    pen,
    palette,
    x + width / 2,
    y + height / 2 - radius * 1.35,
    radius,
  )
}

/** The donor's photo in the shape, or a drawing in the same place. */
export function pictureIn(
  { pen, details, palette }: CardPaint,
  box: CardArea,
  shape: Path2D,
) {
  if (details.photo) return photoIn(pen, details.photo, box, shape)
  pen.save()
  pen.clip(shape)
  cellsIn(pen, palette, box)
  pen.restore()
}

/** Our logo. Dark cards carry it on a white plate, so its green stays. */
export function brand(
  { pen, logo }: CardPaint,
  x: number,
  y: number,
  plate = false,
) {
  if (plate) fillBox(pen, WHITE, { x, y, width: 336, height: 122 }, 28)
  pen.drawImage(logo, x + 12, y + 9, 312, 104)
}

export const site = (
  pen: Pen,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = "left",
) => write(pen, CARD_SITE, x, y, { size: 40, color, align })

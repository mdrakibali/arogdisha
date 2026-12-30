import type { CardArea, CardPaint } from "@/types/donor-card.type"
import { WHITE, drop, photoIn, setLetters, groupText } from "./pen"

type Pen = CanvasRenderingContext2D

/** A second sheet to work on, in card pixels. */
export function sheet(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.ceil(width)
  canvas.height = Math.ceil(height)
  const pen = canvas.getContext("2d")
  if (!pen) throw new Error("No canvas")
  pen.imageSmoothingQuality = "high"
  return { canvas, pen }
}

/** Where a person of this shape stands: as large as fits, feet on the ground. */
export function standIn(person: ImageBitmap, box: CardArea): CardArea {
  const scale = Math.min(box.width / person.width, box.height / person.height)
  const width = person.width * scale
  const height = person.height * scale
  return {
    x: box.x + (box.width - width) / 2,
    y: box.y + box.height - height,
    width,
    height,
  }
}

/** An arch, for a photo that still has its background. */
export function archIn({ x, y, width, height }: CardArea) {
  const path = new Path2D()
  path.roundRect(x, y, width, height, [width / 2, width / 2, 0, 0])
  return path
}

/**
 * The donor in front of the drawing. A photo that could not be cut out stands
 * in an arch of the same size.
 */
export function figure(
  { pen, details }: CardPaint,
  box: CardArea,
  { shadow }: { readonly shadow?: string } = {},
) {
  const { photo } = details
  if (!photo) return
  if (!photo.person) {
    const width = Math.min(box.width, box.height * 0.72)
    const frame = { ...box, x: box.x + (box.width - width) / 2, width }
    pen.save()
    pen.strokeStyle = WHITE
    pen.lineWidth = 20
    pen.stroke(archIn(frame))
    pen.restore()
    photoIn(pen, photo, frame, archIn(frame))
    return
  }
  const at = standIn(photo.person, box)
  pen.save()
  if (shadow) {
    pen.shadowColor = shadow
    pen.shadowBlur = 50
    pen.shadowOffsetY = 10
  }
  pen.drawImage(photo.person, at.x, at.y, at.width, at.height)
  pen.restore()
}

/** Our logo in one colour. */
export function mark(
  { pen, logo }: CardPaint,
  x: number,
  y: number,
  width: number,
  color: string,
) {
  const height = (width * logo.naturalHeight) / logo.naturalWidth
  const { canvas, pen: ink } = sheet(width * 2, height * 2)
  ink.drawImage(logo, 0, 0, canvas.width, canvas.height)
  ink.globalCompositeOperation = "source-in"
  ink.fillStyle = color
  ink.fillRect(0, 0, canvas.width, canvas.height)
  pen.drawImage(canvas, x, y, width, height)
}

/** The blood group in a flat drop. */
export function groupDrop(
  { pen, details }: CardPaint,
  x: number,
  top: number,
  radius: number,
  fill: string | CanvasGradient,
  color: string,
) {
  pen.save()
  pen.shadowColor = "#00000040"
  pen.shadowBlur = 30
  pen.shadowOffsetY = 10
  pen.fillStyle = fill
  pen.fill(drop(x, top, radius))
  pen.restore()
  const text = groupText(details)
  setLetters(pen, text, {
    size: radius * 1.15,
    align: "center",
    fit: radius * 1.6,
  })
  pen.fillStyle = color
  const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } =
    pen.measureText(text)
  pen.fillText(text, x, top + radius * 1.66 + (up - down) / 2)
}

/** One line whose letters are `height` tall at most, centred in the box. */
export function fillLetters(
  pen: Pen,
  text: string,
  box: CardArea,
  color: string | CanvasGradient,
) {
  setLetters(pen, text, { size: 1000 })
  const all = pen.measureText(text)
  const wide = all.actualBoundingBoxLeft + all.actualBoundingBoxRight
  const tall = all.actualBoundingBoxAscent + all.actualBoundingBoxDescent
  const scale = Math.min(box.width / wide, box.height / tall)
  setLetters(pen, text, { size: 1000 * scale })
  pen.fillStyle = color
  pen.fillText(
    text,
    box.x + (box.width - wide * scale) / 2 + all.actualBoundingBoxLeft * scale,
    box.y +
      (box.height - tall * scale) / 2 +
      all.actualBoundingBoxAscent * scale,
  )
}

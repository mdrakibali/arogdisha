import { CARD_TITLES } from "@/constants/donor-card.constant"
import type { CardArea, CardPaint } from "@/types/donor-card.type"
import { clear, mix, paintPage, shades, site } from "./art"
import { archIn, fillLetters, groupDrop, mark, standIn } from "./figure"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  INNER_WIDTH,
  WHITE,
  circle,
  factLine,
  groupText,
  photoIn,
  setLetters,
  write,
} from "./pen"

type Pen = CanvasRenderingContext2D

const MIDDLE = CARD_WIDTH / 2
const PATCH: CardArea = { x: 270, y: 232, width: 540, height: 660 }
const THREADS = { gold: "#e2a11b", leaf: "#1f8f63", blue: "#2a6fb0" } as const

/** A petal that points away from the middle. */
function petal(from: number, to: number, half: number) {
  const long = to - from
  return new Path2D(
    `M0 ${-from}C${-half * 1.3} ${-from - long * 0.3} ${-half} ${-from - long * 0.72} 0 ${-to}C${half} ${-from - long * 0.72} ${half * 1.3} ${-from - long * 0.3} 0 ${-from}Z`,
  )
}

/** One row of running stitch along a path. */
function stitch(pen: Pen, path: Path2D, color: string, width = 6, step = 20) {
  pen.save()
  pen.setLineDash([step, step * 0.72])
  pen.lineCap = "round"
  pen.lineWidth = width
  pen.strokeStyle = color
  pen.stroke(path)
  pen.restore()
}

/** The rows that quilt the whole cloth, wider and wider around the patch. */
function quilt(pen: Pen, color: string) {
  for (let grow = 74; grow < 820; grow += 26) {
    stitch(
      pen,
      archIn({
        x: PATCH.x - grow,
        y: PATCH.y - grow,
        width: PATCH.width + grow * 2,
        height: PATCH.height + grow + 700,
      }),
      color,
      3,
      13,
    )
  }
}

/** A flower of eight stitched petals. */
function flower(pen: Pen, x: number, y: number, size: number, color: string) {
  pen.save()
  pen.translate(x, y)
  for (let index = 0; index < 8; index++) {
    pen.rotate(Math.PI / 4)
    pen.fillStyle = color
    pen.fill(petal(size * 0.2, size, size * 0.27))
    pen.strokeStyle = clear(WHITE, 0.75)
    pen.lineWidth = 3
    pen.setLineDash([7, 6])
    pen.beginPath()
    pen.moveTo(0, -size * 0.36)
    pen.lineTo(0, -size * 0.84)
    pen.stroke()
  }
  pen.setLineDash([])
  pen.fillStyle = THREADS.gold
  pen.fill(circle(0, 0, size * 0.2))
  pen.restore()
}

/** The kalka, the curled mango shape of every old kantha. */
function kalka(
  pen: Pen,
  x: number,
  y: number,
  size: number,
  side: number,
  color: string,
) {
  pen.save()
  pen.translate(x, y)
  pen.scale((side * size) / 100, size / 100)
  const shape = (grow: number) => {
    const path = new Path2D()
    path.addPath(
      new Path2D(
        "M8 -96C64 -84 74 -30 58 10C42 52 -8 62 -38 34C-70 2 -56 -48 -18 -56C14 -62 34 -38 20 -16C40 -40 34 -78 8 -96Z",
      ),
      new DOMMatrix([grow, 0, 0, grow, 0, 0]),
    )
    return path
  }
  pen.fillStyle = color
  pen.fill(shape(1))
  stitch(pen, shape(1.18), color, 4, 9)
  stitch(pen, shape(0.74), WHITE, 3.4, 8)
  pen.fillStyle = THREADS.gold
  pen.fill(circle(-4, 4, 11))
  pen.restore()
}

/** The donor sewn onto a quilt. */
export function kanthaCard(paint: CardPaint) {
  const { pen, details, palette } = paint
  const { photo } = details
  const { deep } = shades(palette)
  const cloth = mix(palette.soft, "#fff6e6", 0.55)
  paintPage(pen, cloth)
  quilt(pen, clear(palette.base, 0.24))

  // The border of the cloth.
  const line = (inset: number) => {
    const path = new Path2D()
    path.roundRect(
      inset,
      inset,
      CARD_WIDTH - inset * 2,
      CARD_HEIGHT - inset * 2,
      26,
    )
    return path
  }
  pen.strokeStyle = palette.base
  pen.lineWidth = 44
  pen.stroke(line(22))
  stitch(pen, line(22), WHITE, 6, 22)
  stitch(pen, line(62), palette.base, 6, 18)

  for (const side of [-1, 1]) {
    const at = (dx: number) => MIDDLE + side * dx
    kalka(pen, at(392), 360, 100, side, palette.base)
    flower(pen, at(398), 560, 62, THREADS.blue)
    kalka(pen, at(392), 770, 92, side, THREADS.leaf)
    flower(pen, at(396), 170, 50, THREADS.leaf)
  }

  // The patch with the photo.
  const edge = {
    x: PATCH.x - 26,
    y: PATCH.y - 26,
    width: PATCH.width + 52,
    height: PATCH.height + 52,
  }
  pen.save()
  pen.shadowColor = clear(deep, 0.4)
  pen.shadowBlur = 24
  pen.shadowOffsetY = 8
  pen.fillStyle = palette.base
  pen.fill(archIn(edge))
  pen.restore()
  const inner = archIn(PATCH)
  pen.fillStyle = mix(palette.soft, WHITE, 0.3)
  pen.fill(inner)
  if (photo?.person) {
    pen.save()
    pen.clip(inner)
    const at = standIn(photo.person, {
      x: PATCH.x - 130,
      y: PATCH.y + 50,
      width: PATCH.width + 260,
      height: PATCH.height - 50,
    })
    pen.drawImage(photo.person, at.x, at.y, at.width, at.height)
    pen.restore()
  } else if (photo) photoIn(pen, photo, PATCH, inner)
  else
    fillLetters(
      pen,
      groupText(details),
      { x: PATCH.x + 70, y: PATCH.y + 190, width: 400, height: 300 },
      palette.base,
    )
  stitch(
    pen,
    archIn({
      x: PATCH.x - 13,
      y: PATCH.y - 13,
      width: PATCH.width + 26,
      height: PATCH.height + 26,
    }),
    WHITE,
    5,
    16,
  )
  if (photo) groupDrop(paint, 806, 640, 92, palette.base, WHITE)

  // Appliqué letters with a thread on the edge.
  const title = CARD_TITLES.kantha
  pen.save()
  setLetters(pen, title, { size: 176, align: "center", fit: 860 })
  pen.lineJoin = "round"
  // Rows of thread follow the letters.
  for (const [width, color, dash] of [
    [46, cloth, 0],
    [32, palette.base, 13],
    [25, cloth, 0],
  ] as const) {
    pen.setLineDash(dash ? [dash, dash * 0.8] : [])
    pen.lineWidth = width
    pen.strokeStyle = color
    pen.strokeText(title, MIDDLE, 1052)
  }
  pen.fillStyle = palette.base
  pen.fillText(title, MIDDLE, 1052)
  pen.restore()
  const centred = { align: "center", fit: 820 } as const
  pen.fillStyle = cloth
  pen.fillRect(120, 1084, 840, 196)
  write(pen, details.name, MIDDLE, 1142, {
    ...centred,
    size: 72,
    color: palette.ink,
  })
  write(pen, factLine(details), MIDDLE, 1196, {
    ...centred,
    size: 40,
    weight: 500,
    color: palette.ink,
  })
  mark(paint, 104, 1210, 205, palette.ink)
  site(pen, INNER_WIDTH + 14, 1264, palette.ink, "right")
}

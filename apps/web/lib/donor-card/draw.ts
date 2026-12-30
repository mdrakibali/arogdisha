import {
  CARD_CALL,
  CARD_PALETTES,
  CARD_SITE,
  CARD_TEMPLATES,
  CARD_TITLE,
} from "@/constants/donor-card.constant"
import type {
  CardPaint,
  CardTemplateId,
  DonorCardDetails,
} from "@/types/donor-card.type"
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  EDGE,
  FOOTER_TOP,
  WHITE,
  cardFont,
  fillBox,
  write,
} from "./pen"
import { countCard, lettersCard, posterCard } from "./bold-templates"
import { badgeCard, stampCard } from "./print-templates"
import { bagCard, dropCard, heartCard } from "./shape-templates"

const PAINTERS: Record<CardTemplateId, (paint: CardPaint) => void> = {
  drop: dropCard,
  heart: heartCard,
  poster: posterCard,
  bag: bagCard,
  stamp: stampCard,
  badge: badgeCard,
  letters: lettersCard,
  count: countCard,
}

export type CardLook = {
  readonly template: CardTemplateId
  /** Null keeps the colour the design came with. */
  readonly palette: string | null
}

export function lookPalette({ template, palette }: CardLook) {
  const id = palette ?? CARD_TEMPLATES.find((it) => it.id === template)?.palette
  return CARD_PALETTES.find((it) => it.id === id) ?? CARD_PALETTES[0]
}

let logo: Promise<HTMLImageElement> | undefined

/** The logo and the letters must be there before anything is drawn. */
export async function loadCardParts(name: string) {
  logo ??= (async () => {
    const image = new Image()
    image.src = "/images/brand/arogdisha-logo.png"
    await image.decode()
    return image
  })()
  const sample = `${CARD_TITLE.join("")} ০১২৩৪৫৬৭৮৯ ABO+− ${CARD_SITE} ${name}`
  const [image] = await Promise.all([
    logo,
    document.fonts.load(cardFont(60), sample),
    document.fonts.load(cardFont(60, 500), sample),
  ])
  return image
}

/** Fills a canvas of any size, so small previews and the picture match. */
export function paintCard(
  canvas: HTMLCanvasElement,
  look: CardLook,
  details: DonorCardDetails,
  logoImage: HTMLImageElement,
) {
  const pen = canvas.getContext("2d")
  if (!pen) throw new Error("No canvas")
  const palette = lookPalette(look)
  pen.setTransform(
    canvas.width / CARD_WIDTH,
    0,
    0,
    canvas.height / CARD_HEIGHT,
    0,
    0,
  )
  pen.imageSmoothingQuality = "high"
  PAINTERS[look.template]({ pen, details, palette })

  fillBox(pen, WHITE, {
    x: 0,
    y: FOOTER_TOP,
    width: CARD_WIDTH,
    height: CARD_HEIGHT - FOOTER_TOP,
  })
  pen.drawImage(logoImage, EDGE - 24, FOOTER_TOP + 28, 378, 126)
  const right = CARD_WIDTH - EDGE
  write(pen, CARD_CALL, right, FOOTER_TOP + 86, {
    size: 42,
    color: palette.ink,
    align: "right",
  })
  write(pen, CARD_SITE, right, FOOTER_TOP + 136, {
    size: 38,
    color: palette.base,
    align: "right",
  })
}

/** The finished picture. It is made on the device and goes nowhere. */
export async function makeCardPicture(
  look: CardLook,
  details: DonorCardDetails,
) {
  const image = await loadCardParts(details.name)
  const canvas = document.createElement("canvas")
  canvas.width = CARD_WIDTH
  canvas.height = CARD_HEIGHT
  paintCard(canvas, look, details, image)
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No picture"))),
      "image/png",
    ),
  )
}

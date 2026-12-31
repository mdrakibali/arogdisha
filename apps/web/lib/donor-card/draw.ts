import {
  CARD_PALETTES,
  CARD_SITE,
  CARD_TEMPLATES,
  CARD_TITLES,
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
} from "./pen"
import { mix, site } from "./art"
import { mark } from "./figure"
import { countCard, lettersCard, posterCard } from "./bold-templates"
import { cinemaCard } from "./cinema-card"
import { dropletCard } from "./droplet-card"
import { alponaCard, prismCard } from "./alpona-cards"
import { horizonCard, medalCard } from "./crest-cards"
import { auroraCard, ribbonCard } from "./gradient-cards"
import { kanthaCard } from "./kantha-card"
import { newsCard } from "./news-card"
import { giantCard, stageCard } from "./poster-cards"
import { freshCard, heroCard } from "./curve-templates"
import { archCard, bloomCard } from "./frame-templates"
import { duotoneCard, glowCard } from "./light-templates"
import { coverCard, pulseCard } from "./cover-templates"
import { badgeCard, stampCard } from "./print-templates"
import { bagCard, dropCard, heartCard } from "./shape-templates"

type Painter = (paint: CardPaint) => void

/** The logo and the site's name below the drawing, in its letter colour. */
const withFooter =
  (paintCardBody: Painter, ground: "dark" | "light"): Painter =>
  (paint) => {
    const color = ground === "dark" ? WHITE : paint.palette.ink
    paintCardBody(paint)
    mark(paint, EDGE - 14, FOOTER_TOP + 34, 300, color)
    site(paint.pen, CARD_WIDTH - EDGE, FOOTER_TOP + 104, color, "right")
  }

const PAINTERS: Record<CardTemplateId, Painter> = {
  stage: stageCard,
  ribbon: ribbonCard,
  aurora: auroraCard,
  medal: medalCard,
  horizon: horizonCard,
  alpona: alponaCard,
  prism: prismCard,
  news: newsCard,
  cinema: cinemaCard,
  droplet: dropletCard,
  giant: giantCard,
  kantha: kanthaCard,
  hero: heroCard,
  fresh: freshCard,
  arch: archCard,
  bloom: bloomCard,
  glow: glowCard,
  duotone: duotoneCard,
  pulse: pulseCard,
  cover: coverCard,
  drop: withFooter(dropCard, "dark"),
  heart: withFooter(heartCard, "light"),
  poster: withFooter(posterCard, "dark"),
  bag: withFooter(bagCard, "light"),
  stamp: withFooter(stampCard, "dark"),
  badge: withFooter(badgeCard, "light"),
  letters: withFooter(lettersCard, "light"),
  count: withFooter(countCard, "dark"),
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

let logoFile: Promise<HTMLImageElement> | undefined

/** The logo and the letters must be there before anything is drawn. */
export async function loadCardParts(name: string) {
  logoFile ??= (async () => {
    const image = new Image()
    image.src = "/images/brand/arogdisha-logo.webp"
    await image.decode()
    return image
  })()
  const sample = `${Object.values(CARD_TITLES).flat().join("")} শ্রেষ্ঠাংশে রক্ত দিয়ে পাশে দাঁড়ালেন ০১২৩৪৫৬৭৮৯ ABO+− ${CARD_SITE} ${name}`
  const [image] = await Promise.all([
    logoFile,
    document.fonts.load(cardFont(60), sample),
    document.fonts.load(cardFont(60, 700), sample),
    document.fonts.load(cardFont(60, 500), sample),
  ])
  return image
}

/** Fills a canvas of any size, so small previews and the picture match. */
export function paintCard(
  canvas: HTMLCanvasElement,
  look: CardLook,
  details: DonorCardDetails,
  logo: HTMLImageElement,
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
  const { photo } = details
  const ground = mix(palette.soft, palette.base, 0.14)
  PAINTERS[look.template]({
    pen,
    details: photo?.demo
      ? { ...details, photo: { ...photo, ground } }
      : details,
    palette,
    logo,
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
      // Quick to make on a phone and small to send. Facebook keeps a JPEG too.
      "image/jpeg",
      0.93,
    ),
  )
}

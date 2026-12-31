export type CardTemplateId =
  | "stage"
  | "ribbon"
  | "aurora"
  | "medal"
  | "horizon"
  | "alpona"
  | "prism"
  | "news"
  | "cinema"
  | "droplet"
  | "giant"
  | "kantha"
  | "hero"
  | "fresh"
  | "arch"
  | "bloom"
  | "glow"
  | "duotone"
  | "pulse"
  | "cover"
  | "drop"
  | "heart"
  | "poster"
  | "bag"
  | "stamp"
  | "badge"
  | "letters"
  | "count"

export type CardPalette = {
  readonly id: string
  readonly name: string
  /** Strong colour that carries white text. */
  readonly base: string
  /** Pale tint of the same colour. */
  readonly soft: string
  /** Dark text on `soft` and white. */
  readonly ink: string
}

export type CardArea = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export type CardPhoto = {
  readonly source: ImageBitmap
  /** The part the donor chose, in pixels of `source`. */
  readonly area: CardArea
  /** The person without the background, trimmed. Null while we have none. */
  readonly person: ImageBitmap | null
  /** A sample person, cut out of its background. */
  readonly demo?: boolean
  /** Colour behind a sample person, set for the palette of the card. */
  readonly ground?: string
}

export type DonorCardDetails = {
  readonly group: string
  readonly name: string
  readonly times: number | null
  readonly lastDonatedOn: string
  readonly photo: CardPhoto | null
}

export type CardPaint = {
  readonly pen: CanvasRenderingContext2D
  readonly details: DonorCardDetails
  readonly palette: CardPalette
  readonly logo: HTMLImageElement
}

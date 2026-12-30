export type CardTemplateId =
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

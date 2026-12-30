import type { CardPalette, CardTemplateId } from "@/types/donor-card.type"

/** Site that every shared card names. */
export const CARD_SITE = "arogdisha.app"
export const CARD_CALL = "আপনিও রক্তদাতা হোন"
export const CARD_TITLE = ["আমি", "রক্তদাতা"] as const

/**
 * Colours of the picture a donor downloads, not of the site. White text on
 * `base` and `ink` text on `soft` both keep a contrast above 4.5.
 */
export const CARD_PALETTES = [
  { id: "red", name: "লাল", base: "#b42318", soft: "#fdeae8", ink: "#5c120c" },
  {
    id: "maroon",
    name: "মেরুন",
    base: "#7a1230",
    soft: "#fae8ee",
    ink: "#4a0a1d",
  },
  {
    id: "pink",
    name: "গোলাপি",
    base: "#b3195f",
    soft: "#fde8f2",
    ink: "#5e0c32",
  },
  {
    id: "orange",
    name: "কমলা",
    base: "#b4490f",
    soft: "#ffeddf",
    ink: "#5f2706",
  },
  {
    id: "green",
    name: "সবুজ",
    base: "#06664c",
    soft: "#ddf4e7",
    ink: "#064e3b",
  },
  { id: "blue", name: "নীল", base: "#1f4e9c", soft: "#e4eefc", ink: "#12305f" },
  {
    id: "purple",
    name: "বেগুনি",
    base: "#5b2a86",
    soft: "#f1e7f9",
    ink: "#3a1a57",
  },
  {
    id: "black",
    name: "কালো",
    base: "#22272e",
    soft: "#eceef1",
    ink: "#22272e",
  },
] as const satisfies readonly CardPalette[]

type PaletteId = (typeof CARD_PALETTES)[number]["id"]

/** `palette` is the colour a design has until the donor picks one. */
export const CARD_TEMPLATES = [
  { id: "hero", name: "গর্বিত রক্তদাতা", palette: "red" },
  { id: "fresh", name: "সতেজ", palette: "green" },
  { id: "arch", name: "আমি রক্ত দিই", palette: "maroon" },
  { id: "bloom", name: "আমার রক্তদান", palette: "red" },
  { id: "glow", name: "আলো", palette: "purple" },
  { id: "duotone", name: "এক রঙের ছবি", palette: "red" },
  { id: "pulse", name: "হৃৎস্পন্দন", palette: "blue" },
  { id: "cover", name: "ম্যাগাজিন", palette: "pink" },
  { id: "drop", name: "রক্তের ফোঁটা", palette: "red" },
  { id: "heart", name: "হৃদয়", palette: "pink" },
  { id: "poster", name: "পোস্টার", palette: "green" },
  { id: "bag", name: "রক্তের ব্যাগ", palette: "maroon" },
  { id: "stamp", name: "ডাকটিকিট", palette: "blue" },
  { id: "badge", name: "পরিচয়পত্র", palette: "orange" },
  { id: "letters", name: "বড় গ্রুপ", palette: "red" },
  { id: "count", name: "কতবার দিয়েছি", palette: "purple" },
] as const satisfies readonly {
  id: CardTemplateId
  name: string
  palette: PaletteId
}[]

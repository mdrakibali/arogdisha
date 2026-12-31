import type { CardPalette, CardTemplateId } from "@/types/donor-card.type"

/** Site that every shared card names. */
export const CARD_SITE = "arogdisha.app"

/** What each design says, so two cards in one feed do not read the same. */
export const CARD_TITLES = {
  stage: ["আমি", "রক্তদাতা"],
  ribbon: "রক্তদানেই জীবন",
  aurora: "আমি রক্তদাতা",
  medal: "সম্মানিত রক্তদাতা",
  horizon: "নতুন ভোরের আশায়",
  alpona: "রক্তদানের আলপনা",
  prism: "প্রাণ বাঁচাই রক্তে",
  news: "রক্ত দিই, পাশে থাকি",
  cinema: "রক্তের টান",
  droplet: "এক ফোঁটা ভালোবাসা",
  giant: "আমার রক্তের গ্রুপ",
  kantha: "রক্তের বাঁধন",
  hero: ["গর্বিত", "রক্তদাতা"],
  fresh: ["স্বেচ্ছায়", "রক্ত দিই"],
  arch: "আমি রক্ত দিই",
  bloom: ["দরকারে", "পাশে আছি"],
  glow: "মানুষের পাশে আছি",
  duotone: "আমিও রক্ত দিই",
  pulse: "প্রতি স্পন্দনে জীবন",
  cover: "রক্তদাতা",
  drop: ["রক্ত দিই", "জীবন বাঁচাই"],
  heart: "ভালোবেসে রক্ত দিই",
  poster: "রক্তদান আমার গর্ব",
  bag: ["এক ব্যাগ", "জীবন"],
  stamp: "রক্তদাতা, বাংলাদেশ",
  badge: "রক্তদাতা কার্ড",
  letters: "গ্রুপের রক্তদাতা আমি",
  count: "আমার রক্তদান",
} as const satisfies Record<CardTemplateId, string | readonly string[]>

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
  { id: "stage", name: "মঞ্চ", palette: "red" },
  { id: "ribbon", name: "রিবন গ্রেডিয়েন্ট", palette: "maroon" },
  { id: "aurora", name: "অরোরা", palette: "purple" },
  { id: "medal", name: "সম্মাননা পদক", palette: "red" },
  { id: "horizon", name: "ভোরের আলো", palette: "orange" },
  { id: "alpona", name: "আলপনা", palette: "maroon" },
  { id: "prism", name: "প্রিজম গ্লাস", palette: "blue" },
  { id: "news", name: "খবরের কাগজ", palette: "red" },
  { id: "cinema", name: "সিনেমার পোস্টার", palette: "red" },
  { id: "droplet", name: "বড় ফোঁটা", palette: "pink" },
  { id: "giant", name: "বিশাল গ্রুপ", palette: "red" },
  { id: "kantha", name: "নকশি কাঁথা", palette: "red" },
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

/**
 * Bangla and Latin spellings of one word share the same consonants, so
 * "rahman" and "রহমান" both become "rhmn". The API builds the same key in SQL
 * from the tables below, and a database test keeps the two alike.
 */
const LETTERS: Record<string, string> = {
  কখ: "k",
  গঘ: "g",
  চছ: "c",
  জঝয: "j",
  টঠতথৎ: "t",
  ডঢদধ: "d",
  পফ: "p",
  বভ: "b",
  ঙঞণনং: "n",
  ম: "m",
  "রঋৃ\u09dc\u09dd": "r",
  ল: "l",
  শষস: "s",
  হ: "h",
  "্": "~",
  " .,()-–—:;/।&+'\"’": " ",
}
/** Vowels, their signs, the dot below, joiners, Latin letters and digits. */
const DROPPED =
  "অআইঈউঊএঐওঔািীুূেৈোৌঁঃ\u09bc\u09df\u200c\u200dabcdefghijklmnopqrstuvwxyz0123456789০১২৩৪৫৬৭৮৯"

const pairs = new Map<string, string>()
for (const [from, to] of Object.entries(LETTERS))
  for (const letter of from) pairs.set(letter, to)

/** For SQL `translate`: letters past the end of `to` are removed. */
export const SOUND_LETTERS = {
  from: [...pairs.keys()].join("") + DROPPED,
  to: [...pairs.values()].join(""),
} as const

/** Applied in order before the letters: silent letters and split forms. */
export const SOUND_REWRITES = [
  ["([সশ])্ব", "\\1"],
  ["ক্ষ", "ক"],
  ["[ডঢ]\u09bc", "র"],
  // র্য is read "rj", as in নির্যাতন and কার্যালয়.
  ["র্য(?!\u09bc)", "রজ"],
  ["্য|য\u09bc", ""],
] as const

const dropped = new Set(DROPPED)

/** The sounds of Bangla text, word by word, with a space at both ends. */
export function soundKey(text: string) {
  let value = text.toLowerCase()
  for (const [pattern, replacement] of SOUND_REWRITES)
    value = value.replace(
      new RegExp(pattern, "g"),
      replacement.replace("\\1", "$1"),
    )
  const letters = [...value].map(
    (letter) => pairs.get(letter) ?? (dropped.has(letter) ? "" : letter),
  )
  return ` ${letters
    .join("")
    .replace(/(.)~\1/g, "$1")
    .replaceAll("~", "")} `
}

/** The same key for a word typed in Latin letters. */
export function latinSoundKey(word: string) {
  return word
    .toLowerCase()
    .replace(/gaon|gaw|gao/g, "ga")
    .replace(/physio/g, "fijio")
    .replace(/logy|logi/g, "loji")
    .replace(/surg/g, "surj")
    .replace(/gen(?=e)/g, "jen")
    .replace(/tion/g, "son")
    .replace(/ng(?![aeiou])/g, "n")
    .replace(/k+h/g, "k")
    .replace(/c*ch+/g, "C")
    .replace(/c(?=[eiy])/g, "s")
    .replace(/ck|c|q/g, "k")
    .replace(/([gjtdpbs])h/g, "$1")
    .replace(/x/g, "ks")
    .replace(/f/g, "p")
    .replace(/v/g, "b")
    .replace(/z/g, "j")
    .replace(/(.)\1+/g, "$1")
    .replace(/[^a-zC]|[aeiouwy]/g, "")
    .toLowerCase()
}

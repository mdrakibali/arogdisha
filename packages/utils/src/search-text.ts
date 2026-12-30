import { latinSoundKey, soundKey } from "./sound-key"

/** What people type, and the word the directory uses for it. */
const EVERYDAY_WORDS: readonly [RegExp, string][] = [
  [/^(heart|hart|হার্ট|হার্টের)$/, "হৃদ"],
  [/^(eye|chokh|chok|cokh|চোখ|চোখের)$/, "চক্ষু"],
  [/^(skin|chamra|স্কিন|চামড়া|চামড়ার|ত্বক|ত্বকের)$/, "চর্ম"],
  [/^(child|baby|kids?|bac+ha|বাচ্চা|বাচ্চার|বাচ্চাদের)$/, "শিশু"],
  [/^(bone|har|haddi|হাড়|হাড়ের|হাড়|হাড়ের)$/, "অর্থোপেডিকস"],
  [/^(ent|nose|throat|ear)$/, "নাক"],
  [/^(chest|lungs?|ফুসফুস|ফুসফুসের)$/, "বক্ষব্যাধি"],
  [/^(mental|psychiatr\w*|মনের)$/, "মানসিক"],
  [/^(brain|nerve|নার্ভ|নার্ভের|স্নায়ু)$/, "নিউরোলজি"],
  [/^(diabetic|sugar|সুগার|সুগারের)$/, "ডায়াবেটিস"],
  [/^(gyn(a|ae)?ecolog\w*|pregnan\w*|মহিলা)$/, "গাইনি"],
  [/^(x-?ray|এক্সরে)$/, "এক্স"],
]

/** Words that name nobody and no place. */
const FILLERS =
  /^(dr|doctors?|daktar|dakter|doktor|md|mohammad|mohammed|er|r|the|and|o|in|at|ডা|ডাঃ|ডাক্তার|ডাক্তারের|ডক্টর|মোঃ|ও|এর)$/

/** Short forms are read as they are: their consonants would match anything. */
const SHORT_FORMS = /^(mri|ecg|usg|eeg|ett|ncv|icu|opg|ana|ot)$|^[^aeiouy]+$/

const BANGLA = /[ঀ-৿]/

const prefixOrWord = (key: string) => (key.length > 2 ? key : `${key} `)

/**
 * One pattern for each word that was typed, to test against a `soundKey`.
 * Short sounds must be a whole word, longer ones may begin it. Empty when the
 * sounds say too little, so only the exact text should be searched.
 */
export function soundPatterns(query: string): string[] {
  const patterns: string[] = []
  // The patterns are regular expressions, so only letters, marks and digits stay.
  const words = query
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}\p{Join_Control}-]+/u)
  for (const word of words) {
    if (!word || FILLERS.test(word)) continue
    const bangla = BANGLA.test(word)
    const owner = bangla
      ? word.replace(/(?<=.{2})(ের|র)$/, "")
      : word.replace(/(?<=.{2})(er|r)$/, "")
    const listed = EVERYDAY_WORDS.find(
      ([pattern]) => pattern.test(word) || pattern.test(owner),
    )?.[1]
    const keyOf = (text: string) =>
      bangla ? soundKey(text).trim() : latinSoundKey(text)
    const key = keyOf(word)
    const shortKey = keyOf(owner)
    const forms: string[] = []
    if (listed) forms.push(prefixOrWord(soundKey(listed).trim()))
    else if (bangla ? key.length < 3 : SHORT_FORMS.test(word) || !key) return []
    if (key.length > (bangla ? 2 : 0)) forms.push(prefixOrWord(key))
    if (owner !== word && shortKey.length > 1) forms.push(`${shortKey} `)
    patterns.push(` (${[...new Set(forms)].join("|")})`)
  }
  return patterns
}

/** Finds typed text in a name, in Bangla or in Latin letters. */
export function matchesSearch(name: string, query: string) {
  const text = query.trim().toLowerCase()
  if (!text || name.toLowerCase().includes(text)) return true
  const patterns = soundPatterns(text)
  const key = soundKey(name)
  return (
    patterns.length > 0 &&
    patterns.every((pattern) => new RegExp(pattern).test(key))
  )
}

import { latinSoundKey, soundKey } from "./sound-key"

/** What people type, and the word the directory uses for it. */
const EVERYDAY_WORDS: readonly [RegExp, string][] = [
  [/^(heart|hart|হার্ট|হার্টের)$/, "হৃদ"],
  [/^(eye|chokh|chok|cokh|চোখ|চোখের)$/, "চক্ষু"],
  [/^(skin|chamra|স্কিন|চামড়া|চামড়ার|ত্বক|ত্বকের)$/, "চর্ম"],
  [/^(child|baby|kids?|bac+h?a|বাচ্চা|বাচ্চার|বাচ্চাদের)$/, "শিশু"],
  [/^(bone|har|haddi|হাড়|হাড়ের|হাড়|হাড়ের)$/, "অর্থোপেডিকস"],
  [/^(ent|nose|throat|ear)$/, "নাক"],
  [/^(chest|lungs?|ফুসফুস|ফুসফুসের)$/, "বক্ষব্যাধি"],
  [/^(mental|psychiatr\w*|মনের)$/, "মানসিক"],
  [/^(brain|nerve|নার্ভ|নার্ভের|স্নায়ু)$/, "নিউরোলজি"],
  [/^(diabetic|sugar|সুগার|সুগারের)$/, "ডায়াবেটিস"],
  [/^(gyn(a|ae)?ecolog\w*|pregnan\w*|মহিলা)$/, "গাইনি"],
  [/^(x-?ray|এক্সরে)$/, "এক্স"],
  [/^[ei]m[ae]r\w*$/, "জরুরি"],
  [/^(deli\w*|maternity|ডেলিভারি)$/, "প্রসূতি"],
  [/^(indo\w*|admi(t|ssion)|ইনডোর)$/, "ভর্তি"],
  [/^(vac\w*|ভ্যাকসিন)$/, "টিকা"],
  [/^(tb|jok+h?a|যক্ষা|টিবি)$/, "যক্ষ্মা"],
  [/^(nutri\w*)$/, "পুষ্টি"],
  [/^(pres\w*|bp|প্রেসার|প্রেশার)$/, "রক্তচাপ"],
  [/^diar\w*$/, "ডায়রিয়া"],
  [/^(lab|laborator\w*|ল্যাব)$/, "প্যাথলজি"],
  [/^ncd$/, "এনসিডি"],
  [/^occ$/, "ওসিসি"],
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
 * sounds say too little, so only the exact text should be searched. While
 * someone is `typing`, the last word may begin any word, however short.
 */
export function soundPatterns(query: string, typing = false): string[] {
  const patterns: string[] = []
  // The patterns are regular expressions, so only letters, marks and digits stay.
  const words = query
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}\p{Join_Control}-]+/u)
  const lastWord = typing ? words.filter(Boolean).at(-1) : undefined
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
    // "xray" would sound like কিশোর.
    if (key.length > (bangla ? 2 : 0) && !/^x-?ray$/.test(word))
      forms.push(word === lastWord ? key : prefixOrWord(key))
    if (owner !== word && shortKey.length > 1) forms.push(`${shortKey} `)
    patterns.push(` (${[...new Set(forms)].join("|")})`)
  }
  return patterns
}

/** Finds typed text in a name, in Bangla or in Latin letters. */
export function matchesSearch(name: string, query: string, typing = false) {
  const text = query.trim().toLowerCase()
  if (!text || name.toLowerCase().includes(text)) return true
  const key = soundKey(name)
  // "somaj seba" is one word in "সমাজসেবা".
  return [text, text.replace(/\s+/g, "")].some((typed) => {
    const patterns = soundPatterns(typed, typing)
    return (
      patterns.length > 0 &&
      patterns.every((pattern) => new RegExp(pattern).test(key))
    )
  })
}

/**
 * A short list that narrows with each letter: "shi" and "shishu" both keep
 * "শিশু". One sound, as in "occ", begins too many words, so whole words win.
 */
export function filterBySearch<T>(
  items: readonly T[],
  textOf: (item: T) => string,
  query: string,
): readonly T[] {
  const text = query.trim().toLowerCase()
  const matching = (typing: boolean) =>
    items.filter((item) => matchesSearch(textOf(item), text, typing))
  const sounds = /^[a-z]+$/.test(text) ? latinSoundKey(text).length : 2
  // A first vowel says nothing yet.
  if (sounds === 0 && text.length < 3) return items
  const whole = sounds === 1 ? matching(false) : []
  return whole.length > 0 ? whole : matching(true)
}

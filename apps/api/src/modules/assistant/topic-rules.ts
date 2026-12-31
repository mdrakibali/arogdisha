import type { AssistantTopic, BloodGroup } from "@arogdisha/contracts"
import { matchesSearch } from "@arogdisha/utils"

import { isAboutDoctor } from "./triage-rules"

/** Used when the model is unavailable. The first match wins. */
const TOPIC_WORDS: readonly [AssistantTopic, RegExp][] = [
  ["ambulance", /অ্যাম্বুলেন্স|এম্বুলেন্স|এ্যাম্বুলেন্স|ambulan|embulen/i],
  [
    "blood",
    /রক্তদাতা|ব্লাড\s*(ব্যাংক|ডোনার|লাগ)|রক্ত\s*(লাগ|দরকার|চাই|প্রয়োজন|দেব|দিতে)|ব্যাগ\s*রক্ত|blood\s*(donor|bank|lagbe)|rokto?\s*lagbe/iu,
  ],
  [
    "test",
    /টেস্ট|এক্স-?\s?রে|আলট্রা|ইসিজি|সিটি\s*স্ক্যান|এমআরআই|রক্ত\s*পরীক্ষা|পরীক্ষার\s*(খরচ|দাম)|\b(test|cbc|x-?ray|ecg|usg|mri)\b/i,
  ],
  ["pharmacy", /ফার্মেসি|ওষুধের\s*দোকান|(ph|f)armac|osudh?er\s*dokan/i],
  [
    "place",
    /(হাসপাতাল|ক্লিনিক|ডায়াগনস্টিক|hospital|clinic|diagnostic)[^।]{0,25}(কোথায়|ঠিকানা|নম্বর|যাব|আছে|খোলা|kotha|number|jabo|ache|ase)/iu,
  ],
]

const PLACE = /হাসপাতাল|ক্লিনিক|ডায়াগনস্টিক|hospital|clinic|diagnostic/iu

/** "other" when nothing in the text is about health care. */
export function topicFromWords(text: string): AssistantTopic {
  const named = TOPIC_WORDS.find(([, words]) => words.test(text))?.[0]
  if (named) return named
  if (isAboutDoctor(text)) return "doctor"
  return PLACE.test(text) ? "place" : "other"
}

const LETTERS: Record<string, string> = {
  এবি: "AB",
  এ: "A",
  বি: "B",
  ও: "O",
}
const GROUP =
  /(?<![\p{L}\p{M}])(ab|a|b|o|এবি|এ|বি|ও)\s*\(?\s*(\+|positive|pos\b|পজিটিভ|পজেটিভ|প্লাস|-|−|–|negative|neg\b|নেগেটিভ|মাইনাস)/iu

/** "ও পজিটিভ", "O+" and "o positive" are all O+. */
export function bloodGroupFromWords(text: string): BloodGroup | null {
  const match = GROUP.exec(text)
  if (!match?.[1] || !match[2]) return null
  const letter = LETTERS[match[1]] ?? match[1].toUpperCase()
  const sign = /^(\+|p|প)/i.test(match[2]) ? "+" : "-"
  return `${letter}${sign}` as BloodGroup
}

export const asksAboutToday = (text: string) =>
  /আজ(কে|কের)?(?![\p{L}\p{M}])|\b(today|ajke?)\b/iu.test(text)

export const asksForBestDoctor = (text: string) =>
  /ভালো|ভাল(?![\p{L}\p{M}])|সেরা|সর্বোত্তম|অভিজ্ঞ|বিশ্বস্ত|\b(valo|bhalo|bhaalo|best|top|sera|shera|good|famous|recommend)\b/iu.test(
    text,
  )

export const asksForLowFee = (text: string) =>
  /কম\s*(ভিজিট|টাকা|ফি|খরচ)|সস্তা|সুলভ|\b(low\s*fee|cheap|kom\s*(visit|fee|taka|khoroch))\b/iu.test(
    text,
  )

/** No listed department treats teeth, and another one would mislead. */
export const isDental = (text: string) =>
  /দাঁত|(?<![\p{L}\p{M}])দাত(ে|ের)?(?![\p{L}\p{M}])|মাড়ি|ডেন্টিস্ট|\b(dant(e|er)?|dat(e|er)|tooth|teeth|dentist|dental)\b/iu.test(
    text,
  )

/** The upazila in the text, also as "ranisankail" or "রানীশংকৈলে". */
export const namesArea = (text: string, area: string) =>
  text.includes(area) ||
  text
    .split(/[\s,।?]+/)
    .some((word) => word.length > 5 && matchesSearch(area, word))

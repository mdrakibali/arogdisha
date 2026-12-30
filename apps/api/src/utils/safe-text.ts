import { toLatinDigits } from "@arogdisha/utils"

import { ApiError } from "./apiError"

const TRADE = [
  /(রক্ত|কিডনি|অঙ্গ|blood|kidney)[^।\n]{0,40}(বিক্রি|বিক্রয়|বেচ|কিনতে|কিনব|কেনা|sell|sale|buy)/i,
  /(বিক্রি|বিক্রয়|বেচ|কিনতে|কিনব|sell|buy)[^।\n]{0,40}(রক্ত|কিডনি|অঙ্গ|blood|kidney)/i,
]
const LINK =
  /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|info|xyz|me|link)\b)/i
const PHONE = /(?:\+?88)?0\s?1[3-9](?:[\s-]?\d){8}/

/** A letter of either script, so a short word is not found inside a long one. */
const EDGE = "[\\p{L}\\p{M}]"
const RUDE_OR_ACCUSING = new RegExp(
  `(?<!${EDGE})(?:${[
    // Accusations: true or not, a person should read them first.
    "দালাল\\p{M}*",
    "চোর",
    "বাটপার",
    "প্রতারক",
    "প্রতারণা",
    "ভুয়া",
    "ঘুষ",
    "খুনি",
    "খুন",
    "হত্যা",
    "ধর্ষ\\p{L}*",
    "যৌন",
    "হয়রানি",
    "dalal",
    "chor",
    "batpar",
    "fake",
    "fraud",
    "scam",
    "cheater",
    "murder(?:er)?",
    // Abuse.
    "কুত্তা",
    "কুকুর",
    "শুয়োর",
    "শালা",
    "হারামি",
    "হারামজাদা",
    "বেশ্যা",
    "মাগি",
    "মাগী",
    "চুদ\\p{M}*",
    "চোদ\\p{M}*",
    "বাল",
    "kutta",
    "harami",
    "magi",
    "chud\\p{L}*",
    "fuck\\p{L}*",
    "bitch",
    "bastard",
    "shit",
  ].join("|")})(?:রা|কে|ের|দের|টা|টি|গুলো)?(?!${EDGE})`.normalize("NFC"),
  "iu",
)
const LONG_NUMBER = /\d(?:[\s-]?\d){6,}/

/** Nothing with these goes public before an admin has read it. */
export function needsHumanReader(text: string) {
  return (
    LINK.test(text) ||
    LONG_NUMBER.test(toLatinDigits(text)) ||
    TRADE.some((pattern) => pattern.test(text)) ||
    RUDE_OR_ACCUSING.test(text.normalize("NFC"))
  )
}

/**
 * Posts and names go live at once, so what must never appear is refused:
 * trade in blood or organs, links, and phone numbers, which brokers use.
 */
export function assertSafeText(text: string) {
  if (TRADE.some((pattern) => pattern.test(text)))
    throw ApiError.badRequest(
      "রক্ত বা অঙ্গ কেনাবেচা আইনত নিষিদ্ধ। এমন লেখা প্রকাশ করা যায় না।",
    )
  if (LINK.test(text))
    throw ApiError.badRequest("লেখার মধ্যে লিংক দেওয়া যায় না।")
  if (PHONE.test(toLatinDigits(text)))
    throw ApiError.badRequest(
      "দালাল ঠেকাতে লেখার মধ্যে ফোন নম্বর দেওয়া যায় না। রক্তের পোস্টে নম্বরের আলাদা ঘর আছে।",
    )
}

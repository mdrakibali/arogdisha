import { toLatinDigits } from "@arogdisha/utils"

import { ApiError } from "./apiError"
import { isRudeOrAccusing } from "./rude-words"

const TRADE = [
  /(রক্ত|কিডনি|অঙ্গ|blood|kidney)[^।\n]{0,40}(বিক্রি|বিক্রয়|বেচ|কিনতে|কিনব|কেনা|sell|sale|buy)/i,
  /(বিক্রি|বিক্রয়|বেচ|কিনতে|কিনব|sell|buy)[^।\n]{0,40}(রক্ত|কিডনি|অঙ্গ|blood|kidney)/i,
]
const LINK =
  /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|info|xyz|me|link)\b)/i
const PHONE = /(?:\+?88)?0\s?1[3-9](?:[\s-]?\d){8}/

const LONG_NUMBER = /\d(?:[\s-]?\d){6,}/

/** Nothing with these goes public before an admin has read it. */
export function needsHumanReader(text: string) {
  return (
    LINK.test(text) ||
    LONG_NUMBER.test(toLatinDigits(text)) ||
    TRADE.some((pattern) => pattern.test(text)) ||
    isRudeOrAccusing(text)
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

/** Common ways to write a test, and the word our test names use. */
const SPELLINGS: readonly [RegExp, string][] = [
  [/আল্?ট্রা|\b(usg|ultra\s*sono|ultrasound)/i, "আল্ট্রাসনোগ্রাম"],
  [/এক্স\s*-?\s*রে|\bx\s*-?\s*ray/i, "এক্স-রে"],
  [/সি\s?বি\s?সি|\bcbc\b/i, "cbc"],
  [/ই\s?সি\s?জি|\becg\b/i, "ecg"],
  [/সুগার|ডায়াবেটিস|\b(sugar|rbs|fbs)\b/i, "sugar"],
]

/**
 * The listed word when the text is little more than a known test, otherwise
 * the text itself, so "Chest X-Ray" still finds only the chest.
 */
export function listedTestName(text: string) {
  const known = SPELLINGS.find(([pattern]) => pattern.test(text))
  if (!known) return text
  return text.trim().split(/\s+/).length > 1 && !/[ঀ-৿]/.test(text)
    ? text
    : known[1]
}

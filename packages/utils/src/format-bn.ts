const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"]

/** Phone numbers and amounts may be typed with Bangla digits. */
export function toLatinDigits(value: string): string {
  return value.replace(/[০-৯]/g, (digit) =>
    String(BENGALI_DIGITS.indexOf(digit)),
  )
}

export function toBengaliNumber(value: number | string): string {
  return String(value).replace(
    /\d/g,
    (digit) => BENGALI_DIGITS[Number(digit)] ?? digit,
  )
}

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"]

export function toBengaliNumber(value: number | string): string {
  return String(value).replace(
    /\d/g,
    (digit) => BENGALI_DIGITS[Number(digit)] ?? digit,
  )
}

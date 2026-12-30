import type { PublicFacilityDetail } from "@arogdisha/contracts"

export const unavailable = "প্রকাশিত তথ্য নেই"

const takaFormat = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 })

/** An unpublished amount is `null`. A stored zero is a published free service. */
export function feeLabel(value: string | null) {
  if (value === null) return "দাম প্রকাশিত হয়নি"
  const amount = Number(value)
  if (!Number.isFinite(amount)) return `৳${value}`
  return amount === 0 ? "ফ্রি" : `৳${takaFormat.format(amount)}`
}

/** Empty when the record has not been checked yet. */
export function freshnessLabel(date: string | null, stale: boolean) {
  if (!date) return ""
  const formatted = new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "medium",
    timeZone: "Asia/Dhaka",
  }).format(new Date(date))
  return stale
    ? `শেষ যাচাই ${formatted} · আপডেট দরকার`
    : `শেষ যাচাই ${formatted}`
}

/** A record that waits for its check gets no label, not a warning. */
export function verificationLabel(
  status: PublicFacilityDetail["verificationStatus"],
) {
  const labels = {
    VERIFIED: "যাচাই করা",
    PENDING: null,
    REJECTED: "যাচাইয়ে বাতিল",
    NEEDS_REVERIFICATION: "আপডেট দরকার",
  }
  return labels[status]
}

export function phoneHref(phone: string | null | undefined) {
  const normalized = phone?.replace(/[ ()-]/g, "")
  return normalized && /^\+?[0-9]{3,18}$/.test(normalized)
    ? `tel:${normalized}`
    : undefined
}

export function externalHttpUrl(value: string | null | undefined) {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    ) {
      return url.href
    }
  } catch {
    return undefined
  }
}
